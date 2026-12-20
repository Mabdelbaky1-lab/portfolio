import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const CARD_TYPE_MAP: Record<string, string> = {
  employee: 'بطاقة موظف',
  student: 'بطاقة طالب',
  visitor: 'بطاقة زائر',
};

const BG_MAP: Record<string, string> = {
  white: 'أبيض سادة',
  light_gray: 'رمادي فاتح سادة',
  light_blue: 'أزرق فاتح سادة',
};

interface AnalyzeBody {
  imageBase64?: string;
  mimeType?: string;
  fileName?: string;
  cardType?: string;
  targetBackground?: string;
  minWidth?: number;
  minHeight?: number;
  localMetrics?: {
    width?: number;
    height?: number;
    fileSizeBytes?: number;
    averageBrightness?: number;
    meetsResolution?: boolean;
  };
}

const analysisSchema = {
  type: 'object',
  properties: {
    faceCount: {
      type: 'integer',
      description: 'عدد الوجوه الواضحة في مقدمة الصورة (الشخص الرئيسي + أي وجوه بارزة).',
    },
    isCenteredAndStraight: {
      type: 'boolean',
      description: 'هل وجه الشخص الرئيسي في منتصف الصورة ومستقيم باتجاه الكاميرا بدون ميلان واضح؟',
    },
    eyesVisibleAndOpen: {
      type: 'boolean',
      description: 'هل العينان ظاهرتان بوضوح ومفتوحتان بدون تغطية؟',
    },
    hasSunglassesOrObstruction: {
      type: 'boolean',
      description: 'هل يرتدي الشخص نظارة شمسية أو كمامة أو قبعة أو أي شيء يغطي ملامح الوجه الأساسية؟',
    },
    backgroundPlainAndMatches: {
      type: 'boolean',
      description: 'هل الخلفية سادة وغير مزدحمة ومطابقة للون المطلوب؟',
    },
    lightingQuality: {
      type: 'string',
      enum: ['ممتازة', 'جيدة', 'مقبولة', 'ضعيفة', 'قاسية'],
      description: 'تقييم جودة الإضاءة وتوزيعها على الوجه.',
    },
    sharpnessQuality: {
      type: 'string',
      enum: ['واضحة', 'مقبولة', 'ضبابية'],
      description: 'تقييم وضوح الصورة وحدة التركيز على الوجه.',
    },
    boundingBox: {
      type: 'object',
      description:
        'إحداثيات مربع الوجه الرئيسي كنسب مئوية من 0 إلى 100 من أبعاد الصورة (x من اليسار، y من الأعلى، width العرض، height الارتفاع).',
      properties: {
        x: { type: 'number' },
        y: { type: 'number' },
        width: { type: 'number' },
        height: { type: 'number' },
      },
      required: ['x', 'y', 'width', 'height'],
    },
    status: {
      type: 'string',
      enum: ['accepted', 'review', 'rejected'],
      description:
        'الحالة النهائية: accepted (مقبولة للطباعة فورًا)، review (تحتاج مراجعة بشرية سريعة)، rejected (مرفوضة وغير صالحة للطباعة).',
    },
    confidence: {
      type: 'integer',
      description: 'نسبة الثقة في التقييم من 0 إلى 100.',
    },
    notes: {
      type: 'array',
      items: { type: 'string' },
      description: 'قائمة ملاحظات واضحة ومختصرة باللغة العربية تشرح نقاط القوة أو المشكلات المكتشفة.',
    },
    recommendation: {
      type: 'string',
      description: 'توصية عملية واحدة واضحة ومختصرة باللغة العربية.',
    },
  },
  required: [
    'faceCount',
    'isCenteredAndStraight',
    'eyesVisibleAndOpen',
    'hasSunglassesOrObstruction',
    'backgroundPlainAndMatches',
    'lightingQuality',
    'sharpnessQuality',
    'status',
    'confidence',
    'notes',
    'recommendation',
  ],
};

function clampPercent(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(100, Math.round(val * 10) / 10));
}

function normalizeErrorResponse(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const lower = raw.toLowerCase();

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: 'مفتاح خدمة التحليل غير مضبوط على الخادم. يرجى التحقق من الإعدادات ثم إعادة المحاولة.',
    };
  }
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'تعذّر التحقق من صلاحية مفتاح الذكاء الاصطناعي. يرجى مراجعة الإعدادات في لوحة Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'تم تجاوز حد الطلبات المؤقت لخدمة التحليل. يرجى الانتظار قليلًا ثم إعادة المحاولة.',
    };
  }
  return {
    status: 502,
    message: 'تعذّر إكمال فحص الصورة حاليًا. يرجى الضغط على زر إعادة المحاولة.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as AnalyzeBody;
      const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const rawMime = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
      const mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;

      if (!imageBase64 || imageBase64.length < 32) {
        res.status(400).json({ error: 'بيانات الصورة مفقودة أو غير صالحة.' });
        return;
      }
      if (!ALLOWED_MIME_TYPES.has(rawMime)) {
        res.status(400).json({ error: 'صيغة الملف غير مدعومة. الصيغ المدعومة هي JPG وPNG وWEBP.' });
        return;
      }
      if (imageBase64.length > 14_000_000) {
        res.status(413).json({ error: 'حجم الصورة كبير جدًا. يرجى اختيار صورة أصغر حجمًا.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'مفتاح خدمة التحليل غير مضبوط على الخادم. يرجى إضافته في الإعدادات.',
        });
        return;
      }

      const cardTypeLabel = CARD_TYPE_MAP[body.cardType ?? 'employee'] ?? 'بطاقة موظف';
      const targetBgLabel = BG_MAP[body.targetBackground ?? 'white'] ?? 'أبيض سادة';
      const minWidth = Number.isFinite(body.minWidth) ? Number(body.minWidth) : 600;
      const minHeight = Number.isFinite(body.minHeight) ? Number(body.minHeight) : 600;
      const metrics = body.localMetrics ?? {};
      const dimsText =
        metrics.width && metrics.height
          ? `${metrics.width}×${metrics.height} بكسل (${metrics.meetsResolution ? 'تطابق الحد الأدنى' : 'أقل من الحد الأدنى المطلوب'})`
          : 'غير متوفرة';
      const brightnessText =
        typeof metrics.averageBrightness === 'number'
          ? `${Math.round(metrics.averageBrightness)} / 255`
          : 'غير متوفر';

      const systemInstruction = `أنت خبير فحص جودة صور بطاقات الهوية وبطاقات الدخول (ID Cards) قبل الطباعة، وتعمل لصالح نظام «دِقّة».
مهمتك فحص الصورة المرفقة بدقة وموضوعية وإرجاع النتيجة بصيغة JSON فقط حسب المخطط المحدد، وباللغة العربية الواضحة والبسيطة.

معايير الفحص:
1. نوع البطاقة المطلوبة: ${cardTypeLabel}.
2. لون الخلفية المطلوب: ${targetBgLabel}.
3. الحد الأدنى للدقة: ${minWidth}×${minHeight} بكسل.
4. نتائج الفحص المحلي المسبق داخل المتصفح:
   - الأبعاد الفعلية: ${dimsText}
   - متوسط السطوع: ${brightnessText}

قواعد القرار الصارمة:
- إذا لم يوجد وجه أو ظهر أكثر من وجه بارز كموضوع رئيسي، أو كان الشخص يرتدي نظارة شمسية تخفي العينين، أو كانت الخلفية مزدحمة جدًا (شارع، مقهى، أثاث كثير، أشخاص آخرون في الخلفية)، أو كانت الدقة الفعلية أقل بكثير من الحد الأدنى، اجعل الحالة "rejected" (مرفوضة).
- إذا كانت هناك ملاحظة بسيطة غير قاطعة (مثل لون خلفية قريب لكنه ليس مطابقًا تمامًا، إضاءة متوسطة، ميلان طفيف جدًا، أو دقة قريبة من الحد)، اجعل الحالة "review" (تحتاج مراجعة).
- إذا كان هناك وجه واحد فقط واضح، مستقيم وفي المنتصف، العينان ظاهرتان ومفتوحتان بدون نظارة شمسية، الخلفية سادة ومطابقة للون المطلوب (${targetBgLabel})، الإضاءة متوازنة، والتركيز واضح، والأبعاد تستوفي الحد الأدنى، اجعل الحالة "accepted" (مقبولة).
- انتبه لتقدير مربع الوجه (boundingBox) بدقة كنسب مئوية من 0 إلى 100 من عرض وارتفاع الصورة بحيث يغطي الرأس كاملًا من أعلى الشعر حتى أسفل الذقن ومن الأذن إلى الأذن. إذا لم يوجد وجه لا تضع قيمًا وهمية واجعل width و height يساويان 0.
- اكتب الملاحظات بلغة عربية عملية ومفهومة لغير المختصين (مثلاً: «الدقة الفعلية أقل من 600×600 بكسل» أو «الشخص يرتدي نظارة شمسية تخفي العينين»).`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: imageBase64,
          },
          {
            type: 'text',
            text: `افحص هذه الصورة لبطاقة «${cardTypeLabel}» بخلفية «${targetBgLabel}» وحد أدنى للدقة ${minWidth}×${minHeight} بكسل، وأعد التقييم الكامل بصيغة JSON.`,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: analysisSchema,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'لم يتم استلام نتيجة من محرك التحليل. يرجى إعادة المحاولة.' });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;

      const rawBox = parsed.boundingBox as Record<string, unknown> | undefined;
      let boundingBox: { x: number; y: number; width: number; height: number } | null = null;
      if (
        rawBox &&
        typeof rawBox.x === 'number' &&
        typeof rawBox.y === 'number' &&
        typeof rawBox.width === 'number' &&
        typeof rawBox.height === 'number' &&
        rawBox.width > 1 &&
        rawBox.height > 1
      ) {
        const x = clampPercent(rawBox.x);
        const y = clampPercent(rawBox.y);
        const width = clampPercent(Math.min(rawBox.width, 100 - x));
        const height = clampPercent(Math.min(rawBox.height, 100 - y));
        if (width > 1 && height > 1) {
          boundingBox = { x, y, width, height };
        }
      }

      const validStatuses = new Set(['accepted', 'review', 'rejected']);
      const status = validStatuses.has(String(parsed.status))
        ? (String(parsed.status) as 'accepted' | 'review' | 'rejected')
        : 'review';

      const lightingOptions = new Set(['ممتازة', 'جيدة', 'مقبولة', 'ضعيفة', 'قاسية']);
      const lightingQuality = lightingOptions.has(String(parsed.lightingQuality))
        ? String(parsed.lightingQuality)
        : 'مقبولة';

      const sharpnessOptions = new Set(['واضحة', 'مقبولة', 'ضبابية']);
      const sharpnessQuality = sharpnessOptions.has(String(parsed.sharpnessQuality))
        ? String(parsed.sharpnessQuality)
        : 'مقبولة';

      const notes = Array.isArray(parsed.notes)
        ? parsed.notes.map((n) => String(n)).filter((s) => s.trim().length > 0)
        : [];

      const confidenceNum = Number(parsed.confidence);
      const confidence = Number.isFinite(confidenceNum)
        ? Math.max(1, Math.min(100, Math.round(confidenceNum)))
        : 75;

      res.json({
        faceCount: Number.isFinite(Number(parsed.faceCount)) ? Math.max(0, Math.round(Number(parsed.faceCount))) : 0,
        isCenteredAndStraight: Boolean(parsed.isCenteredAndStraight),
        eyesVisibleAndOpen: Boolean(parsed.eyesVisibleAndOpen),
        hasSunglassesOrObstruction: Boolean(parsed.hasSunglassesOrObstruction),
        backgroundPlainAndMatches: Boolean(parsed.backgroundPlainAndMatches),
        lightingQuality,
        sharpnessQuality,
        boundingBox,
        status,
        confidence,
        notes,
        recommendation:
          typeof parsed.recommendation === 'string' && parsed.recommendation.trim().length > 0
            ? parsed.recommendation.trim()
            : 'يرجى مراجعة الصورة يدويًا قبل الطباعة.',
      });
    } catch (err) {
      const normalized = normalizeErrorResponse(err);
      res.status(normalized.status).json({ error: normalized.message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
