declare module 'nodemailer' {
  export type Transporter = {
    sendMail(options: {
      from: string;
      to: string;
      subject: string;
      text: string;
    }): Promise<unknown>;
  };

  const nodemailer: {
    createTransport(options: unknown): Transporter;
  };

  export default nodemailer;
}