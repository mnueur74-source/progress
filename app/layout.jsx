
import "./globals.css";

export const metadata = {
  title: "DAYFLOW | Daily Routine Tracker",
  description: "Your personal daily habit tracker."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
