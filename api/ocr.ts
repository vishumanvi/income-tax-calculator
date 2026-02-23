/**
 * Serverless API proxy for paystub OCR.
 *
 * This file is a placeholder for a serverless function (e.g., Vercel, Netlify)
 * that receives an uploaded image/PDF and calls Claude Vision API for
 * structured paystub data extraction.
 *
 * Deploy as: POST /api/ocr
 * Body: multipart/form-data with "file" field
 * Response: PaystubOCRResult JSON
 *
 * Example implementation with Claude Vision:
 *
 * import Anthropic from '@anthropic-ai/sdk';
 *
 * const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
 *
 * export default async function handler(req, res) {
 *   const file = req.body.file; // base64 encoded
 *   const response = await client.messages.create({
 *     model: 'claude-sonnet-4-20250514',
 *     max_tokens: 1024,
 *     messages: [{
 *       role: 'user',
 *       content: [
 *         {
 *           type: 'image',
 *           source: { type: 'base64', media_type: 'image/png', data: file },
 *         },
 *         {
 *           type: 'text',
 *           text: `Extract the following fields from this paystub as JSON:
 *             - grossPay (number)
 *             - federalWithholding (number)
 *             - stateWithholding (number)
 *             - socialSecurity (number)
 *             - medicare (number)
 *             - retirement401k (number or null)
 *             - hsaContribution (number or null)
 *             - payFrequency ("weekly"|"biweekly"|"semimonthly"|"monthly"|null)
 *             - ytdGrossPay (number or null)
 *             - ytdFederalWithholding (number or null)
 *             Return ONLY valid JSON.`,
 *         },
 *       ],
 *     }],
 *   });
 *   const parsed = JSON.parse(response.content[0].text);
 *   res.json({ ...parsed, confidence: 0.9, rawFields: {} });
 * }
 */

export {};
