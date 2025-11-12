// prisma/seed.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const categories = [
  { slug: 'marketing',        name: 'Marketing' },
  { slug: 'software-dev',     name: 'Software Development' },
  { slug: 'creative-writing', name: 'Creative Writing' },
  { slug: 'data-analysis',    name: 'Data Analysis' },
  { slug: 'education',        name: 'Education' },
  { slug: 'productivity',     name: 'Productivity' },
  { slug: 'design',           name: 'Design' },
  { slug: 'customer-support', name: 'Customer Support' },
  { slug: 'misc',             name: 'Misc' }
];

async function main() {
  // Upsert de categorías para que no duplique si corres el seed otra vez
  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
  }

  // Prompt de ejemplo (opcional)
  const dev = await prisma.category.findUnique({ where: { slug: 'software-dev' } });
  if (dev) {
    await prisma.prompt.create({
      data: {
        title: 'Express API boilerplate',
        content: 'Create an Express.js REST API with CRUD endpoints for a Task model...',
        authorAlias: 'anon',
        categoryId: dev.id,
      },
    });
  }
}

main()
  .then(async () => { 
    console.log('Seed completed'); 
    await prisma.$disconnect(); 
  })
  .catch(async (e) => { 
    console.error(e); 
    await prisma.$disconnect(); 
    process.exit(1); 
  });
