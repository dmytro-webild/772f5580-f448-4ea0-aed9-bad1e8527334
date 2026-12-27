import { Outlet } from "react-router-dom";
import NavbarHudBar from "@/components/navbars/NavbarHudBar";
import FooterFieldWordmark from "@/components/sections/footer/FooterFieldWordmark";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-particles="logistics" data-button="default" data-card="filled" data-pattern="none">
      <header data-webild-section="Header">
        <NavbarHudBar
          brand="GIN Groupe Interload"
          navItems={[
            {
              name: "Freight Solutions",
              href: "#services"
            },
            {
              name: "Logistics Advantage",
              href: "#gallery"
            },
            {
              name: "Performance",
              href: "#metrics"
            },
            {
              name: "FAQ",
              href: "#faq"
            }
          ]}
          primaryButton={{
            text: "Contact Us",
            href: "#contact"
          }}
        />
      </header>
      <main className="flex-grow" data-particles="logistics" data-button="default" data-card="filled" data-pattern="none">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" id="footer" data-section="footer">
        <FooterFieldWordmark
          brand="GIN GROUPE INTERLOAD NEJTRANS"
          offices={[
            "Paris Headquarters, France",
            "Frankfurt Logistics Hub, Germany"
          ]}
          columns={[
            {
              title: "Services",
              links: [
                {
                  text: "Air Freight Solutions",
                  href: "#services"
                },
                {
                  text: "Ocean Cargo Shipping",
                  href: "#services"
                },
                {
                  text: "Road Export Logistics",
                  href: "#services"
                }
              ]
            },
            {
              title: "Company",
              links: [
                {
                  text: "About Interload",
                  href: "#hero"
                },
                {
                  text: "Logistic Advantages",
                  href: "#gallery"
                },
                {
                  text: "Excellence Metrics",
                  href: "#metrics"
                }
              ]
            },
            {
              title: "Support",
              links: [
                {
                  text: "Client Testimonials",
                  href: "#testimonial"
                },
                {
                  text: "Logistics FAQ",
                  href: "#faq"
                },
                {
                  text: "Contact Us",
                  href: "#contact"
                }
              ]
            },
            {
              title: "Legal",
              links: [
                {
                  text: "Privacy Policy",
                  href: "#"
                },
                {
                  text: "Terms of Service",
                  href: "#"
                },
                {
                  text: "Global Compliance",
                  href: "#"
                }
              ]
            }
          ]}
          copyright="© 2026 GIN Groupe Interload Nejtrans. All rights reserved."
          backToTop="Back to top"
          imageSrc="https://img.b2bpic.net/free-photo/truck-driver-occupation_342744-284.jpg"
          imageAlt="GIN Groupe Interload Nejtrans transport truck delivering global freight cargo"
          ariaLabel="Site footer"
        />
      </footer>
    </div>
  );
}
