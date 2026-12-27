import HeroParticleIsland from "@/components/sections/hero/HeroParticleIsland";
import ServicesFieldCards from "@/components/sections/features/ServicesFieldCards";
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
        readout="15K+ DELIVERIES"
        brand="GIN Groupe Interload Nejtrans"
        introDelay={1.4}
      />

      <div id="hero" data-webild-section="HeroParticleIsland" data-webild-section-id="HeroParticleIsland-1" data-section="hero" data-scene>
        <HeroParticleIsland
          title="Reliable Export & Transport Solutions"
          description="Connecting your business to the world via air, sea, and land. Excellence in every shipment."
          primaryButton={{
            text: "Start Shipping",
            href: "#contact"
          }}
          readoutValue={98.5}
          readoutUnit="%"
          readoutCaption="On-time delivery rate across global routes"
          scrollHint="Scroll to explore"
          introDelay={1.4}
        />
      </div>

      <div id="services" data-webild-section="ServicesFieldCards" data-webild-section-id="ServicesFieldCards-1" data-section="services">
        <ServicesFieldCards
          tag="Core Capabilities"
          title="End-to-End Transport"
          items={[
            {
              label: "Ground Freight",
              title: "Road Freight",
              imageSrc: "https://storage.googleapis.com/webild/users/user_3NschGGnpjHiw15jrJ1A3AzVF21/uploaded-1798413470804-1tictv21.png",
              imageAlt: "Road Freight",
              description: "Door-to-door trucking across the continent."
            },
            {
              label: "Ocean Cargo",
              title: "Maritime Shipping",
              imageSrc: "https://img.b2bpic.net/free-photo/aerial-view-container-cargo-ship-sea_335224-737.jpg",
              imageAlt: "Aerial view of container cargo ship in sea.",
              description: "Cost-effective solutions for large scale exports."
            },
            {
              label: "Air Cargo",
              title: "Air Transport",
              imageSrc: "https://img.b2bpic.net/free-photo/airplane-taking-off-sunset_23-2152021800.jpg",
              imageAlt: "Airplane taking off during sunset",
              description: "Rapid response for time-sensitive deliveries."
            },
            {
              label: "Export Hubs",
              title: "Customs & Warehousing",
              imageSrc: "https://img.b2bpic.net/free-photo/warehouse-storage-interior-with-shelves-loaded-with-goods_342744-1484.jpg",
              imageAlt: "Warehouse storage interior with shelves loaded with goods",
              description: "Complete export documentation and secure warehouse storage."
            }
          ]}
        />
      </div>

      <div id="gallery" data-webild-section="GalleryFieldRail" data-webild-section-id="GalleryFieldRail-1" data-section="gallery" data-scene>
        <GalleryFieldRail
          tag="Expertise"
          title="Our Logistic Advantage"
          items={[
            {
              title: "24/7 Freight Monitoring",
              readout: "24/7 Active",
              imageSrc: "https://img.b2bpic.net/free-photo/young-man-working-warehouse_23-2149128346.jpg",
              imageAlt: "Young man working in a warehouse"
            },
            {
              title: "Customs Compliance Hub",
              readout: "98% Cleared",
              imageSrc: "https://img.b2bpic.net/free-photo/serious-mature-inspector-consulting-black-female-employee-his-checking-warehouse-completing-form-copy-space-front-view-labor-inspection-concept_74855-14266.jpg",
              imageAlt: "Serious mature inspector consulting Black female employee during his checking of warehouse and completing form. Copy space, front view. Labor and inspection concept"
            },
            {
              title: "Strategic Warehouse Facilities",
              readout: "40+ Global Hubs",
              imageSrc: "https://img.b2bpic.net/free-photo/distribution-warehouse-building-interior-large-storage-area-with-goods-shelf_342744-1452.jpg",
              imageAlt: "Distribution warehouse building interior and large storage area with goods on the shelf"
            },
            {
              title: "Secured Fleet Transport",
              readout: "100% Protected",
              imageSrc: "https://img.b2bpic.net/free-photo/red-truck-highway-freight-transport-logistics-route_169016-73168.jpg",
              imageAlt: "Red truck on highway freight transport and logistics route"
            },
            {
              title: "Sustainable Eco Logistics",
              readout: "-30% Carbon",
              imageSrc: "https://img.b2bpic.net/free-photo/transport-logistics-products_23-2151541836.jpg",
              imageAlt: "Transport and logistics of products"
            },
            {
              title: "Rapid Dispatch System",
              readout: "15K+ Shipments",
              imageSrc: "https://img.b2bpic.net/free-photo/medium-shot-man-writing-box_23-2148902573.jpg",
              imageAlt: "Medium shot man writing on box"
            },
            {
              title: "Global Export Network",
              readout: "120 Countries",
              imageSrc: "https://img.b2bpic.net/free-photo/transport-logistics-products_23-2151541830.jpg",
              imageAlt: "cargo ship on ocean"
            }
          ]}
        />
      </div>

      <div id="metrics" data-webild-section="MetricsParticleField" data-webild-section-id="MetricsParticleField-1" data-section="metrics">
        <MetricsParticleField
          label="Our Impact"
          title="Excellence by the Numbers"
          items={[
            {
              value: 15,
              suffix: "K+",
              label: "Containers Shipped"
            },
            {
              value: 98,
              suffix: "%",
              label: "On-Time Delivery"
            },
            {
              value: 40,
              suffix: "+",
              label: "Countries Served"
            },
            {
              value: 24,
              suffix: "/7",
              label: "Support Available"
            }
          ]}
        />
      </div>

      <div id="testimonial" data-webild-section="TestimonialCaseSlider" data-webild-section-id="TestimonialCaseSlider-1" data-section="testimonial">
        <TestimonialCaseSlider
          tag="Client Stories"
          title="Why Global Partners Choose Our Freight & Export Solutions"
          items={[
            {
              quote: "Interload changed our entire export strategy. Unmatched service quality.",
              name: "Holly Shaw",
              role: "Head of Ops, Apex Global",
              label: "Success Story",
              imageSrc: "https://img.b2bpic.net/free-photo/aerial-view-large-oil-tanker-navigating-port-phillip-bay_1308-189201.jpg",
              imageAlt: "Aerial View of a Large Oil Tanker Navigating Port Phillip Bay",
              href: "#contact"
            },
            {
              quote: "Reliable and responsive. Their air transport team knows customs inside out.",
              name: "Nathan Bennett",
              role: "Supply Chain Manager",
              label: "Success Story",
              imageSrc: "https://img.b2bpic.net/free-photo/white-semi-truck-with-trailer-driving-highway-commercial-transport-moves-along-road_169016-72385.jpg",
              imageAlt: "White semi truck with a trailer driving on a highway commercial transport moves along the road",
              href: "#contact"
            },
            {
              quote: "Consistently high service levels and fast transit times for global shipments.",
              name: "Grace Ramirez",
              role: "CEO, Vantage Exports",
              label: "Success Story",
              imageSrc: "https://img.b2bpic.net/free-photo/commercial-airplane-boarding-passengers-tarmac-gold-coast-airport_1308-188340.jpg",
              imageAlt: "Commercial Airplane Boarding Passengers on Tarmac at Gold Coast Airport",
              href: "#contact"
            },
            {
              quote: "The speed and ocean freight efficiency are game changers for operations.",
              name: "Connor Foster",
              role: "Logistics Director",
              label: "Success Story",
              imageSrc: "https://img.b2bpic.net/free-photo/logistic-center-with-colorful-storage-units_23-2148902602.jpg",
              imageAlt: "Logistic center with colorful storage units",
              href: "#contact"
            }
          ]}
        />
      </div>

      <div id="faq" data-webild-section="FaqNumberedRows" data-webild-section-id="FaqNumberedRows-1" data-section="faq">
        <FaqNumberedRows
          tag="Common Questions"
          title="Logistics Support"
          items={[
            {
              title: "What is your main transport hub?",
              description: "We manage key hubs in major international ports and airports."
            },
            {
              title: "Do you handle customs documentation?",
              description: "Yes, our team manages all required paperwork for every shipment."
            },
            {
              title: "How do I track my cargo?",
              description: "Our team provides automated daily progress updates for all your shipments."
            },
            {
              title: "What modes do you use?",
              description: "We combine land freight, maritime cargo, and aviation services for complete coverage."
            },
            {
              title: "What international regions do you serve?",
              description: "GIN Groupe Interload Nejtrans operates air, sea, and road freight routes connecting major commercial hubs globally."
            }
          ]}
        />
      </div>

      <div id="contact" data-webild-section="ContactTickForm" data-webild-section-id="ContactTickForm-1" data-section="contact">
        <ContactTickForm
          title="Request Export Quote"
          submitText="Submit Inquiry"
          successText="Thank you. Our dispatch team will contact you shortly."
          readout="48.85 N / 2.35 E"
          sendingText="Sending..."
          errorText="Transmission failed. Please try again."
          labels={{
            name: "Full Name",
            email: "Corporate Email",
            company: "Company Name",
            message: "Cargo Details & Route"
          }}
        />
      </div>
    </>
  );
}
