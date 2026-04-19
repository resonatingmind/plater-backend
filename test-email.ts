import { sendEmail } from './src/utils/email';
import dotenv from 'dotenv';
import path from 'path';

// Load env
dotenv.config({ path: path.resolve(__dirname, '.env') });

async function main() {
  console.log('Sending test email...');
  try {
    const result = await sendEmail(
      'adityakumar980724@gmail.com',
      'Test Email from Plater',
      '<h1>Success!</h1><p>This is a test email sent via Resend from your Plater backend configuration.</p>'
    );
    console.log('Email sent successfully:', result);
  } catch (error) {
    console.error('Failed to send email:', error);
  }
}

main();
