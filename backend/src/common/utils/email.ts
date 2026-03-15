import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../../config/env';
import { ApplicationStatus } from '../../modules/applications/application.entity';

type ApplicationStatusEmailInput = {
  to: string;
  candidateName: string;
  jobTitle: string;
  status: ApplicationStatus;
};

let transporter: Transporter | null | undefined;

const getTransporter = (): Transporter | null => {
  if (transporter !== undefined) {
    return transporter;
  }

  if (!env.mail.host || !env.mail.from) {
    transporter = null;
    return transporter;
  }

  transporter = nodemailer.createTransport({
    host: env.mail.host,
    port: env.mail.port,
    secure: env.mail.secure,
    auth: env.mail.user
      ? {
          user: env.mail.user,
          pass: env.mail.pass,
        }
      : undefined,
  });

  return transporter;
};

const buildStatusCopy = (
  candidateName: string,
  jobTitle: string,
  status: ApplicationStatus,
): { subject: string; text: string } => {
  if (status === ApplicationStatus.Shortlisted) {
    return {
      subject: `Update on your application for ${jobTitle}`,
      text: `Hi ${candidateName},\n\nYour application for ${jobTitle} has been shortlisted. The employer may contact you for the next steps.\n\nRegards,\nJob Portal`,
    };
  }

  if (status === ApplicationStatus.Rejected) {
    return {
      subject: `Update on your application for ${jobTitle}`,
      text: `Hi ${candidateName},\n\nYour application for ${jobTitle} has been reviewed and was not selected at this time.\n\nRegards,\nJob Portal`,
    };
  }

  return {
    subject: `Application received for ${jobTitle}`,
    text: `Hi ${candidateName},\n\nWe have received your application for ${jobTitle}. Its current status is pending.\n\nRegards,\nJob Portal`,
  };
};

export const sendApplicationStatusEmail = async ({
  to,
  candidateName,
  jobTitle,
  status,
}: ApplicationStatusEmailInput): Promise<void> => {
  const mailTransporter = getTransporter();

  if (!mailTransporter) {
    console.warn(`Email skipped for ${to}: mail transport is not configured.`);
    return;
  }

  const message = buildStatusCopy(candidateName, jobTitle, status);

  await mailTransporter.sendMail({
    from: env.mail.from,
    to,
    subject: message.subject,
    text: message.text,
  });
};