export const DEFAULT_MODULES = [
  {
    _id: "mod_default_1",
    moduleNumber: 1,
    periods: "10 Periods",
    title: "FUNDAMENTAL CLOUD COMPUTING AND VIRTUALIZATION",
    description:
      "Core concepts, terminology, benefits, challenges, roles, characteristics of Cloud Computing, and fundamentals of virtualization technologies.",
    createdAt: "2026-01-01T00:01:00.000Z",
    updatedAt: "2026-01-01T00:01:00.000Z",
    pdfs: [],
    syllabus: [
      {
        heading: "Cloud Computing",
        items: [
          { label: "Origin and Influences" },
          { label: "Basic Concepts and Terminology" },
          { label: "Goals and Benefits" },
          { label: "Risks and Challenges" },
          { label: "Roles and Boundaries" },
          { label: "Cloud Characteristics" },
        ],
      },
      {
        heading: "Introduction to Virtualization",
        items: [
          { label: "Characteristics" },
          { label: "Taxonomy of Virtualization Technologies" },
          { label: "Pros and Cons of Virtualization" },
        ],
      },
      {
        heading: "Virtualization Technologies",
        items: [
          { label: "Xen" },
          { label: "VMware" },
          { label: "Hyper-V" },
        ],
      },
    ],
  },
  {
    _id: "mod_default_2",
    moduleNumber: 2,
    periods: "08 Periods",
    title: "UNDERSTANDING CLOUD MODELS AND ARCHITECTURES",
    description:
      "NIST and Cloud Cube models, cloud deployment and service models, cloud computing stack architecture, and connecting to the cloud.",
    createdAt: "2026-01-01T00:02:00.000Z",
    updatedAt: "2026-01-01T00:02:00.000Z",
    pdfs: [],
    syllabus: [
      {
        heading: "Cloud Models",
        items: [
          { label: "NIST Model" },
          { label: "Cloud Cube Model" },
          {
            label: "Deployment Models",
            subitems: [
              "Public Cloud",
              "Private Cloud",
              "Hybrid Cloud",
              "Community Cloud",
            ],
          },
          {
            label: "Service Models",
            subitems: ["IaaS", "PaaS", "SaaS"],
          },
        ],
      },
      {
        heading: "Understanding Cloud Architecture",
        items: [
          { label: "Exploring the Cloud Computing Stack" },
          { label: "Composability" },
          { label: "Infrastructure" },
          { label: "Platforms" },
          { label: "Virtual Appliances" },
          { label: "Communication Protocols" },
          { label: "Applications" },
        ],
      },
      {
        heading: "Connecting to the Cloud",
        items: [
          { label: "Jolicloud Netbook OS" },
          { label: "Chromium OS – The Browser as an Operating System" },
        ],
      },
    ],
  },
  {
    _id: "mod_default_3",
    moduleNumber: 3,
    periods: "09 Periods",
    title: "UNDERSTANDING CLOUD SERVICES, APPLICATIONS AND CAPACITY PLANNING",
    description:
      "IaaS, PaaS, SaaS, IDaaS, and CaaS service models along with cloud capacity planning, baseline metrics, load testing, and scaling.",
    createdAt: "2026-01-01T00:03:00.000Z",
    updatedAt: "2026-01-01T00:03:00.000Z",
    pdfs: [],
    syllabus: [
      {
        heading: "Understanding Cloud Services and Applications",
        items: [],
      },
      {
        heading: "Infrastructure as a Service (IaaS)",
        items: [
          { label: "IaaS Workloads" },
          { label: "Pods" },
          { label: "Aggregation" },
          { label: "Silos" },
        ],
      },
      {
        heading: "Platform as a Service (PaaS)",
        items: [],
      },
      {
        heading: "Software as a Service (SaaS)",
        items: [
          { label: "SaaS Characteristics" },
          { label: "Open SaaS and SOA" },
          { label: "Salesforce.com and CRM SaaS" },
        ],
      },
      {
        heading: "Identity as a Service (IDaaS)",
        items: [
          { label: "Identity" },
          { label: "Networked Identity Service Classes" },
          { label: "Identity System Codes of Conduct" },
          { label: "IDaaS Interoperability" },
        ],
      },
      {
        heading: "Compliance as a Service (CaaS)",
        items: [],
      },
      {
        heading: "Capacity Planning",
        items: [
          { label: "Defining Baseline and Metrics" },
          { label: "Baseline Measurements" },
          { label: "System Metrics" },
          { label: "Load Testing" },
          { label: "Resource Ceilings" },
          { label: "Server and Instance Types" },
          { label: "Network Capacity and Scaling" },
        ],
      },
    ],
  },
  {
    _id: "mod_default_4",
    moduleNumber: 4,
    periods: "10 Periods",
    title: "EXPLORING PLATFORM AS A SERVICE (PaaS)",
    description:
      "PaaS application frameworks, Google Web Services and App Engine, and Microsoft Cloud Services including Windows Azure and Windows Live.",
    createdAt: "2026-01-01T00:04:00.000Z",
    updatedAt: "2026-01-01T00:04:00.000Z",
    pdfs: [],
    syllabus: [
      {
        heading: "PaaS Application Frameworks",
        items: [
          { label: "Drupal" },
          { label: "Eccentex AppBase 3.0" },
          { label: "LongJump" },
          { label: "Squarespace" },
          { label: "WaveMaker" },
          { label: "Wolf Frameworks" },
        ],
      },
      {
        heading: "Exploring PaaS Using Google Web Services",
        items: [
          { label: "Surveying the Google Application Portfolio" },
          { label: "Google Toolkit" },
          { label: "Working with Google App Engine" },
        ],
      },
      {
        heading: "Exploring PaaS Using Microsoft Cloud Services",
        items: [
          { label: "Exploring Microsoft Cloud Services" },
          { label: "Defining the Windows Azure Platform" },
          {
            label: "Windows Live",
            subitems: [
              "Windows Live Essentials",
              "Windows Live Home",
              "Windows Live for Mobile",
            ],
          },
        ],
      },
    ],
  },
  {
    _id: "mod_default_5",
    moduleNumber: 5,
    periods: "08 Periods",
    title: "EXPLORING INFRASTRUCTURE AS A SERVICE (IaaS)",
    description:
      "Amazon Web Services architecture, Elastic Compute Cloud (EC2), Amazon Storage Systems (S3, EBS, CloudFront), and AWS Database Services.",
    createdAt: "2026-01-01T00:05:00.000Z",
    updatedAt: "2026-01-01T00:05:00.000Z",
    pdfs: [],
    syllabus: [
      {
        heading: "Understanding Amazon Web Services",
        items: [{ label: "Amazon Web Service Components and Services" }],
      },
      {
        heading: "Working with Elastic Compute Cloud (EC2)",
        items: [
          { label: "Amazon Machine Images" },
          { label: "Pricing Models" },
          { label: "System Images and Software" },
          { label: "Creating an Account and Instance on EC2" },
        ],
      },
      {
        heading: "Working with Amazon Storage Systems",
        items: [
          { label: "Amazon Simple Storage System (S3)" },
          { label: "Amazon Elastic Block Store (EBS)" },
          { label: "CloudFront" },
        ],
      },
      {
        heading: "Understanding Amazon Database Services",
        items: [
          { label: "Amazon SimpleDB" },
          { label: "Amazon Relational Database Service (RDS)" },
          { label: "Choosing a Database for AWS" },
        ],
      },
    ],
  },
];
