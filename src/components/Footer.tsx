const Footer = () => (
  <footer className="border-t bg-primary py-6">
    <div className="container mx-auto px-4 text-center text-sm text-primary-foreground/70">
      <p>© {new Date().getFullYear()} Government Hospital Appointment System. All rights reserved.</p>
      <p className="mt-1">Ministry of Health & Family Welfare, Government of India</p>
    </div>
  </footer>
);

export default Footer;
