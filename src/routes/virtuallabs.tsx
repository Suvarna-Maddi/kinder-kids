import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/virtuallabs")({
  component: lazyRouteComponent(() =>
    import("@/features/VirtualLabs/VirtualLabsRoot").then((m) => ({
      default: m.VirtualLabsRoot,
    }))
  ),
  head: () => {
    const canonicalUrl = "https://kinderkidsspace.in/virtuallabs";
    const schema = {
      "@context": "https://schema.org",
      "@type": "Course",
      name: "3D Virtual Science Labs — KinderKidsSpace",
      description:
        "Immersive 3D Virtual Science Discovery Labs for children aged 3–12. Interactive chemistry, physics, biology, space, environment, and nature experiments.",
      provider: {
        "@type": "EducationalOrganization",
        name: "KinderKidsSpace",
        sameAs: "https://kinderkidsspace.in/",
      },
    };

    return {
      meta: [
        { title: "3D Virtual Science Labs — Interactive Experiments | KinderKidsSpace" },
        {
          name: "description",
          content:
            "Immersive 3D Virtual Science Discovery Labs for children aged 3–12. Interactive experiments in chemistry, physics, biology, astronomy, ecology and nature.",
        },
        {
          name: "keywords",
          content:
            "3D Virtual Science Labs, Kids science experiments, Online chemistry lab for kids, Interactive physics simulations, Space planetarium for children, Educational science games",
        },
        {
          property: "og:title",
          content: "3D Virtual Science Labs — Interactive Experiments | KinderKidsSpace",
        },
        {
          property: "og:description",
          content:
            "Enter a 3D science discovery center. Conduct experiments, observe realistic simulations, and earn badges across 6 virtual laboratories.",
        },
        { property: "og:url", content: canonicalUrl },
        { property: "og:type", content: "website" },
      ],
      links: [{ rel: "canonical", href: canonicalUrl }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(schema),
        },
      ],
    };
  },
});
