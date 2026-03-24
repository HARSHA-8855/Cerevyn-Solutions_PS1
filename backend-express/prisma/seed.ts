import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing existing data...');
  await prisma.actionLog.deleteMany({});
  await prisma.workflowExecution.deleteMany({});
  await prisma.workflowEvent.deleteMany({});
  await prisma.workflow.deleteMany({});
  await prisma.lead.deleteMany({});

  console.log('Seeding targeted specific leads...');
  const leads = [
    { name: 'Roshitha', phone: '+10000000001', email: 'roshithakommana18@gmail.com', status: 'New', interestLevel: 9 },
    { name: 'Harsha', phone: '+10000000002', email: 'harshavardhan.vandranki@gmail.com', status: 'New', interestLevel: 10 },
    { name: 'Gojo Satoru', phone: '+10000000003', email: 'gojosatoru.unlimitedvoid07@gmail.com', status: 'New', interestLevel: 10 },
    
    { name: 'Michael Scott', phone: '+12025550101', email: 'michael@dundermifflin.com', status: 'New', interestLevel: 9 },
    { name: 'Jim Halpert', phone: '+12025550102', email: 'jim@dundermifflin.com', status: 'New', interestLevel: 8 },
    { name: 'Pam Beesly', phone: '+12025550103', email: 'pam@dundermifflin.com', status: 'New', interestLevel: 6 },
    { name: 'Dwight Schrute', phone: '+12025550104', email: 'dwight@dundermifflin.com', status: 'Qualified', interestLevel: 10 },
    { name: 'Angela Martin', phone: '+12025550105', email: 'angela@dundermifflin.com', status: 'New', interestLevel: 4 },
  ];

  for (const lead of leads) {
    await prisma.lead.create({ data: lead });
  }

  console.log('Seeding workflows...');
  
  // High Intent Workflow targeting the exact emails provided
  const highIntentDefinition = {
    trigger: { event: 'new_lead' },
    settings: {
      stopOnFailure: true,
      defaultRetry: { maxAttempts: 3, backoffMs: 1000, onFailure: 'stop' },
      scoring: {
        hotThreshold: 7,
        coldThreshold: 3,
        rules: [
          { expression: 'lead.interestLevel > 7', points: 10 },
        ]
      }
    },
    steps: [
      {
        id: 'step_1',
        type: 'send_email',
        condition: 'decision.segment == "hot"',
        params: {
          to: '{{lead.email}}',
          subject: 'Priority Onboarding & Exclusive Welcome',
          body: 'Hello {{lead.name}},\n\nSince you showed incredibly high interest, we are thrilled to welcome you!\n\nPlease check this exclusive link we generated just for you.\n\nBest,\nAutomated Ops Team'
        }
      },
      {
        id: 'step_2',
        type: 'send_sms',
        condition: 'decision.segment == "hot"',
        params: {
          to: '{{lead.phone}}',
          message: 'Hi {{lead.name}}, please check your email for priority onboarding.'
        }
      },
      {
        id: 'step_3',
        type: 'update_crm',
        condition: 'decision.segment == "hot"',
        params: {
          status: 'Qualified'
        }
      },
    ]
  };

  await prisma.workflow.create({
    data: {
      name: 'High Interest Lead Routing',
      triggerEvent: 'new_lead',
      isActive: true,
      version: 1,
      definition: highIntentDefinition
    }
  });

  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
