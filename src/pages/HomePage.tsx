import HeroParticleIsland from "@/components/sections/hero/HeroParticleIsland";
import ServicesFieldCards from "@/components/sections/features/ServicesFieldCards";
import MirrorStage from "@/components/showcase/MirrorStage";
import { buildContainerVessel } from "@/components/models/buildContainerVessel";
import GalleryFieldRail from "@/components/sections/gallery/GalleryFieldRail";
import MetricsParticleField from "@/components/sections/metrics/MetricsParticleField";
import TestimonialCaseSlider from "@/components/sections/testimonial/TestimonialCaseSlider";
import FaqNumberedRows from "@/components/sections/faq/FaqNumberedRows";
import ContactTickForm from "@/components/sections/contact/ContactTickForm";
import LoaderSignalDot from "@/components/loaders/LoaderSignalDot";

export default function HomePage() {
  return (
    <>
      <LoaderSignalDot
        readout="ISO 9001 · AEO"
        brand="Groupe Interload & Nejtrans"
        introDelay={1.4}
      />

      <div id="hero" data-webild-section="HeroParticleIsland" data-webild-section-id="HeroParticleIsland-1" data-section="hero" data-scene>
        <HeroParticleIsland
          title="Freight & Customs Between Africa and Europe"
          description="Groupe Interload & Nejtrans (GIN) delivers freight forwarding, transit, customs clearance (dédouanement), and multimodal cargo transport from Tangier, Morocco."
          primaryButton={{
            text: "Request a Quote",
            href: "#contact"
          }}
          readoutValue={35.8}
          readoutUnit="°N"
          readoutCaption="Tangier, Morocco — Africa to Europe trade corridor"
          scrollHint="Scroll to explore"
          introDelay={1.4}
        />
      </div>

      <div id="services" data-webild-section="ServicesFieldCards" data-webild-section-id="ServicesFieldCards-1" data-section="services">
        <ServicesFieldCards
          tag="Core Services"
          title="Freight, Transit & Clearance"
          items={[
            {
              label: "Road & TIR",
              title: "Road Freight & TIR",
              imageSrc: "https://storage.googleapis.com/webild/users/user_3NschGGnpjHiw15jrJ1A3AzVF21/uploaded-1798413470804-1tictv21.png",
              imageAlt: "Road freight and TIR cross-border transport linking Africa and Europe",
              description: "National and international road transport, including TIR operations across Africa–Europe corridors."
            },
            {
              label: "Ocean & Agency",
              title: "Maritime & Consignation",
              imageSrc: "https://img.b2bpic.net/free-photo/aerial-view-container-cargo-ship-sea_335224-737.jpg",
              imageAlt: "Aerial view of container cargo ship navigating open waters",
              description: "Maritime freight forwarding, shipping agency and consignation, plus port handling and stevedoring."
            },
            {
              label: "Air Cargo",
              title: "Air Freight",
              imageSrc: "https://img.b2bpic.net/free-photo/airplane-taking-off-sunset_23-2152021800.jpg",
              imageAlt: "Cargo aircraft departing at sunset for international air freight",
              description: "Responsive air freight forwarding for time-sensitive cargo moving via Morocco."
            },
            {
              label: "Customs & Trade",
              title: "Dédouanement & Brokerage",
              imageSrc: "https://img.b2bpic.net/free-photo/warehouse-storage-interior-with-shelves-loaded-with-goods_342744-1484.jpg",
              imageAlt: "Logistics warehouse storage interior supporting customs clearance and transit",
              description: "Customs clearance (dédouanement), transit operations, brokerage, and cargo insurance."
            }
          ]}
        />
      </div>

      <div id="showcase" data-webild-section="MirrorStage" data-webild-section-id="MirrorStage-1" data-section="showcase" data-scene>
        <MirrorStage
          buildModel={buildContainerVessel}
          title="TANGIER"
          glow="#c6f19d"
          angle={-28}
          tilt={10}
          swing={34}
          light={0.95}
          ariaLabel="Interactive 3D container vessel gliding above a glossy mirror floor representing Groupe Interload and Nejtrans maritime freight from Tangier"
        />
      </div>

      <div id="gallery" data-webild-section="GalleryFieldRail" data-webild-section-id="GalleryFieldRail-1" data-section="gallery" data-scene>
        <GalleryFieldRail
          tag="Tangier & Network"
          title="Built on the Africa–Europe Corridor"
          items={[
            {
              title: "15 Rue Nador, Rés. Borj Assil",
              readout: "Main Office",
              imageSrc: "https://img.b2bpic.net/free-photo/young-man-working-warehouse_23-2149128346.jpg",
              imageAlt: "Logistics specialist coordinating cargo operations at the Tangier hub"
            },
            {
              title: "Customs Clearance & Transit",
              readout: "AEO Status",
              imageSrc: "https://img.b2bpic.net/free-photo/serious-mature-inspector-consulting-black-female-employee-his-checking-warehouse-completing-form-copy-space-front-view-labor-inspection-concept_74855-14266.jpg",
              imageAlt: "Customs inspector reviewing freight documentation for dédouanement compliance"
            },
            {
              title: "Rés. Ain Zahran · N° 18",
              readout: "TFZ Entrance",
              imageSrc: "https://img.b2bpic.net/free-photo/distribution-warehouse-building-interior-large-storage-area-with-goods-shelf_342744-1452.jpg",
              imageAlt: "Cargo distribution warehouse supporting Tangier Free Zone trade flows"
            },
            {
              title: "Road Freight Including TIR",
              readout: "Cross-Border",
              imageSrc: "https://img.b2bpic.net/free-photo/red-truck-highway-freight-transport-logistics-route_169016-73168.jpg",
              imageAlt: "Freight truck operating on an international highway transport route"
            },
            {
              title: "Quality Management System",
              readout: "ISO 9001",
              imageSrc: "https://img.b2bpic.net/free-photo/transport-logistics-products_23-2151541836.jpg",
              imageAlt: "Organized freight containers staged for quality-controlled dispatch"
            },
            {
              title: "Centre de Vie du SAS EST",
              readout: "Branch N° 115",
              imageSrc: "https://img.b2bpic.net/free-photo/medium-shot-man-writing-box_23-2148902573.jpg",
              imageAlt: "Operations team member logging shipment details for dispatch"
            },
            {
              title: "Maritime & Port Handling",
              readout: "Africa–Europe",
              imageSrc: "https://img.b2bpic.net/free-photo/transport-logistics-products_23-2151541830.jpg",
              imageAlt: "Container vessel transporting cargo along maritime corridors"
            }
          ]}
        />
      </div>

      <div id="metrics" data-webild-section="MetricsParticleField" data-webild-section-id="MetricsParticleField-1" data-section="metrics">
        <MetricsParticleField
          label="Group Profile"
          title="Groupe Interload & Nejtrans"
          items={[
            {
              value: 3,
              label: "Tangier Offices & Branches"
            },
            {
              value: "9001",
              prefix: "ISO ",
              label: "Quality Processes"
            },
            {
              value: 200,
              prefix: "51–",
              label: "Group Employees"
            },
            {
              value: 3,
              suffix: " Modes",
              label: "Road (TIR), Maritime & Air"
            }
          ]}
        />
      </div>

      <div id="testimonial" data-webild-section="TestimonialCaseSlider" data-webild-section-id="TestimonialCaseSlider-1" data-section="testimonial">
        <TestimonialCaseSlider
          tag="Group Highlights"
          title="Connecting Tangier, Africa & Europe Through Integrated Logistics"
          items={[
            {
              quote: "Freight forwarding, transit, customs clearance (dédouanement), and national/international cargo transport anchored in Tangier.",
              name: "Tangier, Morocco",
              role: "Africa–Europe Trade Corridor",
              label: "Core Business",
              imageSrc: "https://img.b2bpic.net/free-photo/aerial-view-large-oil-tanker-navigating-port-phillip-bay_1308-189201.jpg",
              imageAlt: "Aerial view of a vessel navigating an international maritime corridor",
              href: "#contact"
            },
            {
              quote: "Road freight including TIR, maritime cargo, air freight, shipping agency/consignation, handling/stevedoring, brokerage, and cargo insurance.",
              name: "Air · Sea · Road",
              role: "Full-Spectrum Transport Modes",
              label: "Capabilities",
              imageSrc: "https://img.b2bpic.net/free-photo/white-semi-truck-with-trailer-driving-highway-commercial-transport-moves-along-road_169016-72385.jpg",
              imageAlt: "Commercial semi truck hauling freight along an international road corridor",
              href: "#services"
            },
            {
              quote: "Public profiles cite ISO 9001 quality processes and AEO status, supported by roughly 51–200 employees across the group.",
              name: "ISO 9001 · AEO",
              role: "Quality & Customs Positioning",
              label: "Certifications",
              imageSrc: "https://img.b2bpic.net/free-photo/commercial-airplane-boarding-passengers-tarmac-gold-coast-airport_1308-188340.jpg",
              imageAlt: "Aircraft positioned on tarmac supporting international air cargo connectivity",
              href: "#faq"
            },
            {
              quote: "Operating from Résidence Borj Assil with branches at Rés. Ain Zahran (TFZ entrance) and Centre de Vie du SAS EST.",
              name: "Abdelhak Nejjar",
              role: "Manager / Director · Public Registry Ref.",
              label: "Leadership & Sites",
              imageSrc: "https://img.b2bpic.net/free-photo/logistic-center-with-colorful-storage-units_23-2148902602.jpg",
              imageAlt: "Modern logistics center with stacked shipping containers",
              href: "#contact"
            }
          ]}
        />
      </div>

      <div id="faq" data-webild-section="FaqNumberedRows" data-webild-section-id="FaqNumberedRows-1" data-section="faq">
        <FaqNumberedRows
          tag="Directory & FAQ"
          title="Group Details"
          items={[
            {
              title: "Where are Groupe Interload & Nejtrans located?",
              description: "Our main office is at 15 Rue Nador, Résidence Borj Assil, 1er étage (Nejtrans N° 14 / Interload N° 15), 90000–90070 Tangier, Morocco. Other listed Tangier branches are Rés. Ain Zahran (1er étage, N° 18, TFZ entrance) and Centre de Vie du SAS EST (N° 115)."
            },
            {
              title: "What services does the group provide?",
              description: "Core services cover freight forwarding, transit, customs clearance (dédouanement), and national/international cargo transport across road (including TIR), maritime, and air freight — plus shipping agency/consignation, handling/stevedoring, brokerage, and cargo insurance."
            },
            {
              title: "What certifications and scale are listed publicly?",
              description: "Public profiles note ISO 9001 quality processes and AEO status, with roughly 51–200 employees across the group (directory estimates for the Nejtrans entity vary)."
            },
            {
              title: "How can I reach Groupe Interload & Nejtrans?",
              description: "Phone: +212 539 94 55 11 (fax: +212 539 94 55 12). Email: info@nejtrans.com. Social profiles include Groupe Interload & Nejtrans on LinkedIn and Groupe Interload Nejtrans on Facebook."
            },
            {
              title: "What are the legal & registry details for Nejtrans?",
              description: "Public Moroccan registries list Nejtrans as SARL / SARL AU (single-member LLC), with Abdelhak Nejjar cited as manager/director (some directories also cite Mohamed El Youssefy). Minor discrepancies exist across filings, so treat these as reference points to verify on an official extract."
            }
          ]}
        />
      </div>

      <div id="contact" data-webild-section="ContactTickForm" data-webild-section-id="ContactTickForm-1" data-section="contact">
        <ContactTickForm
          title="Contact Tangier Desk"
          submitText="Submit Inquiry"
          successText="Thank you. Our team will follow up regarding your shipment."
          readout="35.76 N / 5.83 W"
          sendingText="Sending..."
          errorText="Transmission failed. Please try again."
          labels={{
            name: "Full Name",
            email: "Corporate Email",
            company: "Company Name",
            message: "Cargo Details & Route"
          }}
          details={[
            {
              label: "Main Office",
              value: "15 Rue Nador, Rés. Borj Assil, 1er étage (Nejtrans N° 14 / Interload N° 15), 90000–90070 Tangier"
            },
            {
              label: "Branches",
              value: "Rés. Ain Zahran (1er étage, N° 18, TFZ entrance) · Centre de Vie du SAS EST (N° 115)"
            },
            {
              label: "Phone",
              value: "+212 539 94 55 11",
              href: "tel:+212539945511"
            },
            {
              label: "Fax",
              value: "+212 539 94 55 12",
              href: "tel:+212539945512"
            },
            {
              label: "Email",
              value: "info@nejtrans.com",
              href: "mailto:info@nejtrans.com"
            },
            {
              label: "Social",
              value: "LinkedIn: Groupe Interload & Nejtrans · Facebook: Groupe Interload Nejtrans"
            }
          ]}
        />
      </div>
    </>
  );
}
