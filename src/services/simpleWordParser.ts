import JSZip from 'jszip';
import { ExamData, Question, ImageData } from '../types';

/**
 * Simple Word Parser - Parse trắc nghiệm với hỗ trợ hình ảnh
 * Format: Câu X. [nội dung]
 *         A. [phương án]
 *         B. [phương án] 
 *         C. [phương án]
 *         D. [phương án]
 * Đáp án đúng: chữ cái A/B/C/D được gạch chân
 * Hình ảnh: Tự động extract từ file Word
 */

interface ParagraphData {
  text: string;
  hasUnderline: boolean;
  imageRIds: string[];  // Relationship IDs of images in this paragraph
}

// Extract text from XML with underline detection and image detection
function extractParagraphs(xmlDoc: Document): ParagraphData[] {
  const paragraphs: ParagraphData[] = [];
  const pElements = xmlDoc.getElementsByTagName('w:p');
  
  for (let i = 0; i < pElements.length; i++) {
    const p = pElements[i];
    let text = '';
    let hasUnderline = false;
    const imageRIds: string[] = [];
    
    const runs = p.getElementsByTagName('w:r');
    for (let j = 0; j < runs.length; j++) {
      const run = runs[j];
      
      // Check for underline in run properties
      const rPr = run.getElementsByTagName('w:rPr')[0];
      if (rPr) {
        const uElements = rPr.getElementsByTagName('w:u');
        if (uElements.length > 0) {
          const uVal = uElements[0].getAttribute('w:val');
          if (uVal && uVal !== 'none') {
            hasUnderline = true;
          }
        }
      }
      
      // Check for images - a:blip elements
      const blips = run.getElementsByTagName('a:blip');
      for (let k = 0; k < blips.length; k++) {
        const embed = blips[k].getAttribute('r:embed');
        if (embed && !imageRIds.includes(embed)) {
          imageRIds.push(embed);
        }
      }
      
      // Check for images in w:drawing
      const drawings = run.getElementsByTagName('w:drawing');
      for (let k = 0; k < drawings.length; k++) {
        const innerBlips = drawings[k].getElementsByTagName('a:blip');
        for (let l = 0; l < innerBlips.length; l++) {
          const embed = innerBlips[l].getAttribute('r:embed');
          if (embed && !imageRIds.includes(embed)) {
            imageRIds.push(embed);
          }
        }
      }
      
      // Check v:imagedata for legacy formats
      const vImageData = run.getElementsByTagName('v:imagedata');
      for (let k = 0; k < vImageData.length; k++) {
        const rid = vImageData[k].getAttribute('r:id') || vImageData[k].getAttribute('o:relid');
        if (rid && !imageRIds.includes(rid)) {
          imageRIds.push(rid);
        }
      }
      
      // Extract text
      const textNodes = run.getElementsByTagName('w:t');
      for (let k = 0; k < textNodes.length; k++) {
        text += textNodes[k].textContent || '';
      }
    }
    
    text = text.trim();
    if (text || imageRIds.length > 0) {
      paragraphs.push({ text, hasUnderline, imageRIds });
    }
  }
  
  return paragraphs;
}

// Normalize Vietnamese text
function normalizeText(text: string): string {
  if (!text) return '';
  return text.normalize('NFC').trim();
}

// Normalize LaTeX
function normalizeLatex(text: string): string {
  if (!text) return '';
  
  // Convert \[...\] → $$...$$
  text = text.replace(/\\\[([\s\S]*?)\\\]/g, '$$$1$$');
  
  // Convert \(...\) → $...$
  text = text.replace(/\\\(([\s\S]*?)\\\)/g, '$$1$');
  
  return text.trim();
}

// Extract images from Word file
async function extractImages(zip: JSZip): Promise<{
  images: ImageData[];
  imageRelMap: Map<string, string>;
}> {
  const images: ImageData[] = [];
  const imageRelMap = new Map<string, string>(); // rId -> filename
  
  try {
    // Read relationships to map rId with filename
    const relsContent = await zip.file('word/_rels/document.xml.rels')?.async('string');
    if (relsContent) {
      const relPattern = /Id="(rId\d+)"[^>]*Target="([^"]+)"/g;
      let match;
      while ((match = relPattern.exec(relsContent)) !== null) {
        const rId = match[1];
        const target = match[2];
        if (target.includes('media/')) {
          const filename = target.split('/').pop() || '';
          imageRelMap.set(rId, filename);
        }
      }
    }
    
    // Extract all images from word/media/
    for (const [path, zipEntry] of Object.entries(zip.files)) {
      if (path.startsWith('word/media/') && !zipEntry.dir) {
        const filename = path.split('/').pop() || '';
        const data = await zipEntry.async('base64');
        
        const ext = filename.split('.').pop()?.toLowerCase() || '';
        const contentTypes: { [key: string]: string } = {
          'png': 'image/png',
          'jpg': 'image/jpeg',
          'jpeg': 'image/jpeg',
          'gif': 'image/gif',
          'webp': 'image/webp',
          'bmp': 'image/bmp',
          'emf': 'image/emf',
          'wmf': 'image/wmf'
        };
        
        // Find corresponding rId
        let rId = '';
        for (const [rid, fname] of imageRelMap.entries()) {
          if (fname === filename) {
            rId = rid;
            break;
          }
        }
        
        images.push({
          id: `img_${images.length}`,
          filename,
          base64: data,
          contentType: contentTypes[ext] || 'image/png',
          rId
        });
      }
    }
  } catch (err) {
    console.warn('⚠️ Error extracting images:', err);
  }
  
  return { images, imageRelMap };
}

export async function parseWordToExam(file: File): Promise<ExamData> {
  console.log('📄 Parsing Word file:', file.name);
  
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);
  
  // 1. Extract images first
  const { images, imageRelMap } = await extractImages(zip);
  console.log('🖼️ Extracted images:', images.length);
  
  // 2. Parse document.xml
  const documentXml = await zip.file('word/document.xml')?.async('string');
  if (!documentXml) {
    throw new Error('Không tìm thấy document.xml trong file Word');
  }

  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(documentXml, 'application/xml');
  
  // 3. Extract paragraphs with image references
  const paragraphs = extractParagraphs(xmlDoc);
  console.log('📝 Total paragraphs:', paragraphs.length);
  
  // 4. Parse questions with images
  const questions = parseQuestions(paragraphs, images, imageRelMap);
  
  console.log('✅ Parsed questions:', questions.length);
  
  return {
    title: file.name.replace('.docx', ''),
    questions,
    images
  };
}

// Find image by rId
function findImageByRId(rId: string, images: ImageData[], imageRelMap: Map<string, string>): ImageData | null {
  // First try direct rId match
  const img = images.find(i => i.rId === rId);
  if (img) return img;
  
  // Try filename match from relMap
  const filename = imageRelMap.get(rId);
  if (filename) {
    return images.find(i => i.filename === filename) || null;
  }
  
  return null;
}

function parseQuestions(
  paragraphs: ParagraphData[], 
  images: ImageData[], 
  imageRelMap: Map<string, string>
): Question[] {
  const questions: Question[] = [];
  let currentQ: Question | null = null;
  let contentBuffer: string[] = [];
  let currentImages: ImageData[] = [];
  
  // Pattern to detect question: Câu X. or Câu X:
  const questionPattern = /^C[âaÂA][uU]\s*(\d+)\s*[.:]\s*(.*)/i;
  // Pattern to detect options: A. B. C. D.
  const optionPattern = /^([A-D])[.\)]\s*(.*)/i;
  
  for (const para of paragraphs) {
    const text = normalizeText(para.text);
    const hasUnderline = para.hasUnderline;
    const imageRIds = para.imageRIds || [];
    
    // Collect images from this paragraph
    for (const rId of imageRIds) {
      const img = findImageByRId(rId, images, imageRelMap);
      if (img && currentQ && !currentImages.find(i => i.id === img.id)) {
        currentImages.push(img);
      }
    }
    
    if (!text && imageRIds.length === 0) continue;
    
    // Detect new question
    const qMatch = text.match(questionPattern);
    if (qMatch) {
      // Save previous question
      if (currentQ) {
        if (contentBuffer.length > 0 && !currentQ.text) {
          currentQ.text = normalizeLatex(contentBuffer.join(' '));
        }
        currentQ.images = currentImages.length > 0 ? [...currentImages] : undefined;
        if (currentQ.text && currentQ.options.length >= 2) {
          questions.push(currentQ);
        }
      }
      
      const qNum = parseInt(qMatch[1]);
      const restText = qMatch[2].trim();
      
      currentQ = {
        number: qNum,
        text: '',
        options: [],
        correctAnswer: null,
        images: undefined
      };
      
      contentBuffer = restText ? [restText] : [];
      currentImages = [];
      
      // Collect images for new question
      for (const rId of imageRIds) {
        const img = findImageByRId(rId, images, imageRelMap);
        if (img && !currentImages.find(i => i.id === img.id)) {
          currentImages.push(img);
        }
      }
      continue;
    }
    
    if (!currentQ) {
      // Images before first question - attach to first question later
      for (const rId of imageRIds) {
        const img = findImageByRId(rId, images, imageRelMap);
        if (img && !currentImages.find(i => i.id === img.id)) {
          currentImages.push(img);
        }
      }
      continue;
    }
    
    // Detect options: A. B. C. D.
    const optMatch = text.match(optionPattern);
    if (optMatch) {
      // Save question text if not yet saved
      if (currentQ.options.length === 0 && contentBuffer.length > 0) {
        currentQ.text = normalizeLatex(contentBuffer.join(' '));
        contentBuffer = [];
      }
      
      const letter = optMatch[1].toUpperCase();
      const optionText = normalizeLatex(optMatch[2].trim());
      
      // Check if this option letter is underlined (correct answer)
      if (hasUnderline) {
        currentQ.correctAnswer = letter;
      }
      
      currentQ.options.push({
        letter,
        text: optionText,
        isCorrect: hasUnderline
      });
      continue;
    }
    
    // Collect content for question text
    if (text) {
      contentBuffer.push(text);
    }
  }
  
  // Save last question
  if (currentQ) {
    if (contentBuffer.length > 0 && !currentQ.text) {
      currentQ.text = normalizeLatex(contentBuffer.join(' '));
    }
    currentQ.images = currentImages.length > 0 ? [...currentImages] : undefined;
    if (currentQ.text && currentQ.options.length >= 2) {
      questions.push(currentQ);
    }
  }
  
  // Sort by question number
  questions.sort((a, b) => a.number - b.number);
  
  return questions;
}

export function validateExamData(data: ExamData): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!data.questions || data.questions.length === 0) {
    errors.push('Không tìm thấy câu hỏi nào trong file');
  }
  
  let questionsWithoutAnswer = 0;
  
  data.questions.forEach((q) => {
    if (!q.text || !q.text.trim()) {
      errors.push(`Câu ${q.number}: Thiếu nội dung câu hỏi`);
    }
    if (q.options.length < 2) {
      errors.push(`Câu ${q.number}: Thiếu phương án trả lời`);
    }
    if (!q.correctAnswer) {
      questionsWithoutAnswer++;
    }
  });
  
  if (questionsWithoutAnswer > 0) {
    errors.push(`Có ${questionsWithoutAnswer} câu chưa có đáp án đúng (cần gạch chân chữ cái đáp án)`);
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}
