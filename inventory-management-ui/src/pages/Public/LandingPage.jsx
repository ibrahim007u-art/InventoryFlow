import { useEffect } from "react";

import BusinessProblemSection from "../../components/landing/BusinessProblemSection";
import CoreFeaturesSection from "../../components/landing/CoreFeaturesSection";
import InventoryWorkflowSection from "../../components/landing/InventoryWorkflowSection";
import LandingDemoSection from "../../components/landing/LandingDemoSection";
import LandingFinalCta from "../../components/landing/LandingFinalCta";
import LandingFooter from "../../components/landing/LandingFooter";
import LandingHero from "../../components/landing/LandingHero";
import LandingNavbar from "../../components/landing/LandingNavbar";

import RoleAccessSection from "../../components/landing/RoleAccessSection";
import SecuritySection from "../../components/landing/SecuritySection";



import "../../styles/landing-page.css";

const PAGE_TITLE =
  "InventoryFlow | SMB Inventory Management";

const PAGE_DESCRIPTION =
  "InventoryFlow helps small businesses manage products, suppliers, stock, sales, invoices and reports through one secure role-based application.";

function LandingPage() {
  useEffect(() => {
    const previousTitle =
      document.title;

    document.title =
      PAGE_TITLE;

    let descriptionElement =
      document.querySelector(
        'meta[name="description"]'
      );

    const previousDescription =
      descriptionElement?.getAttribute(
        "content"
      );

    let createdDescription =
      false;

    if (!descriptionElement) {
      descriptionElement =
        document.createElement(
          "meta"
        );

      descriptionElement.setAttribute(
        "name",
        "description"
      );

      document.head.appendChild(
        descriptionElement
      );

      createdDescription =
        true;
    }

    descriptionElement.setAttribute(
      "content",
      PAGE_DESCRIPTION
    );

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });

    return () => {
      document.title =
        previousTitle;

      if (
        createdDescription &&
        descriptionElement
      ) {
        descriptionElement.remove();
      } else if (
        descriptionElement &&
        previousDescription !== null &&
        previousDescription !== undefined
      ) {
        descriptionElement.setAttribute(
          "content",
          previousDescription
        );
      }
    };
  }, []);

  return (
    <div className="inventory-landing-page">
      <a
        href="#landing-main-content"
        className="inventory-landing-skip-link"
      >
        Skip to main content
      </a>

      <LandingNavbar />

      <main id="landing-main-content">
        <LandingHero />

        <BusinessProblemSection />

        <CoreFeaturesSection />

        <InventoryWorkflowSection />

        <RoleAccessSection />

        <LandingDemoSection />

        <SecuritySection />

        <LandingFinalCta />
      </main>

      <LandingFooter />
    </div>
  );
}

export default LandingPage;