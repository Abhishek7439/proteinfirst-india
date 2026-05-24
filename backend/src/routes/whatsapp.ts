import { Router, Request, Response } from 'express';
import { handleWhatsAppMessage } from '../services/whatsappService';
import { logger } from '../utils/logger';

const router = Router();

// Twilio webhooks are typically POST requests formatted as application/x-www-form-urlencoded
router.post('/webhook', async (req: Request, res: Response) => {
  try {
    const responseMessage = await handleWhatsAppMessage(req.body);
    
    // Twilio expects TwiML response
    res.type('text/xml');
    res.send(`
      <Response>
        <Message>${responseMessage}</Message>
      </Response>
    `);
  } catch (error) {
    logger.error('Webhook error:', error);
    res.status(500).send('Internal Server Error');
  }
});

export default router;
