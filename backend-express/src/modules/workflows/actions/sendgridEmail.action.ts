import nodemailer from "nodemailer";

export type SendEmailActionInput = {
  to: string;
  subject: string;
  body: string;
};

// We will cache the test account so we don't recreate it on every email
let transporter: nodemailer.Transporter | null = null;
let testAccount: nodemailer.TestAccount | null = null;

async function getTransporter() {
  if (transporter) return transporter;
  console.log("[email] Creating Ethereal test account...");
  testAccount = await nodemailer.createTestAccount();
  transporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: testAccount.user, // generated ethereal user
      pass: testAccount.pass, // generated ethereal password
    },
  });
  return transporter;
}

export async function sendEmailViaSendGrid(input: SendEmailActionInput) {
  try {
    const mailer = await getTransporter();

    // eslint-disable-next-line no-console
    console.log("[email logic] sending email via nodemailer...", {
      to: input.to,
      subject: input.subject,
    });
    
    const info = await mailer.sendMail({
      from: '"Automated Workflow Ops" <workflow@ethereal.email>', 
      to: input.to, 
      subject: input.subject, 
      text: input.body, 
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log(`\n======================================================`);
    console.log(`✅  EMAIL SUCCESSFULLY SENT TO: ${input.to}`);
    console.log(`🔗  VIEW INBOX PREVIEW: ${previewUrl}`);
    console.log(`======================================================\n`);

    return {
      provider: "nodemailer-ethereal",
      providerRef: info.messageId,
      previewUrl: previewUrl,
    };
  } catch (err: any) {
    console.error("[email error]", err.message);
    return {
      provider: "nodemailer-error",
      providerRef: `error-${Date.now()}`,
    };
  }
}
