import { Outlet } from "react-router-dom";
import NavbarHudBar from "@/components/navbars/NavbarHudBar";
import FooterFieldWordmark from "@/components/sections/footer/FooterFieldWordmark";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-particles="logistics" data-button="default" data-card="filled" data-pattern="none">
      <header data-webild-section="Header">
        <NavbarHudBar
          brand="GIN · Interload & Nejtrans"
          navItems={[
            {
              name: "Services",
              href: "#services"
            },
            {
              name: "3D Vessel",
              href: "#showcase"
            },
            {
              name: "Tangier Hubs",
              href: "#gallery"
            },
            {
              name: "Group Profile",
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
          brand="NEJTRANS"
          offices={[
            "15 Rue Nador, Rés. Borj Assil",
            "90000–90070 Tangier, Morocco",
            "Rés. Ain Zahran · TFZ Entrance",
            "Centre de Vie du SAS EST, N° 115"
          ]}
          columns={[
            {
              title: "Services",
              links: [
                {
                  text: "Road Freight & TIR",
                  href: "#services"
                },
                {
                  text: "Maritime & Consignation",
                  href: "#services"
                },
                {
                  text: "Air Freight",
                  href: "#services"
                },
                {
                  text: "Customs & Brokerage",
                  href: "#services"
                }
              ]
            },
            {
              title: "Group",
              links: [
                {
                  text: "Overview",
                  href: "#hero"
                },
                {
                  text: "3D Vessel Showcase",
                  href: "#showcase"
                },
                {
                  text: "Tangier Branches",
                  href: "#gallery"
                },
                {
                  text: "Certifications & FAQ",
                  href: "#faq"
                }
              ]
            },
            {
              title: "Contact",
              links: [
                {
                  text: "+212 539 94 55 11",
                  href: "tel:+212539945511"
                },
                {
                  text: "Fax +212 539 94 55 12",
                  href: "tel:+212539945512"
                },
                {
                  text: "info@nejtrans.com",
                  href: "mailto:info@nejtrans.com"
                },
                {
                  text: "Request a Quote",
                  href: "#contact"
                }
              ]
            },
            {
              title: "Social",
              links: [
                {
                  text: "LinkedIn",
                  href: "#contact"
                },
                {
                  text: "Facebook",
                  href: "#contact"
                },
                {
                  text: "Registry Info",
                  href: "#faq"
                }
              ]
            }
          ]}
          copyright="2026 Groupe Interload & Nejtrans. All rights reserved."
          backToTop="Back to top"
          imageSrc="https://img.b2bpic.net/free-photo/truck-driver-occupation_342744-284.jpg"
          imageAlt="Groupe Interload and Nejtrans transport truck serving Africa and Europe freight corridors"
          ariaLabel="Site footer"
        />
      </footer>
    </div>
  );
}
