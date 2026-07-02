import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

const apps = [
  { fullName: "Ana Margarida Silva", email: "ana.silva@exemplo.pt", phone: "+351 912 345 678", country: "Portugal", city: "Lisboa", linkedin: "linkedin.com/in/anasilva", website: "", profileType: "Empresa", experienceLevel: "Mais de 5 anos", interests: '["Formação","Tecnologia"]', objective: "Expansão Empresarial", legalStructure: "Empresa Ativa", score: "A+", status: "Novo" },
  { fullName: "João Pedro Costa", email: "joao.costa@exemplo.pt", phone: "+351 913 222 111", country: "Portugal", city: "Porto", linkedin: "", website: "costamarketing.pt", profileType: "Marketing Digital", experienceLevel: "2 a 5 anos", interests: '["Marketing","IA"]', objective: "Negócio Principal", legalStructure: "ENI Ativo", score: "A", status: "Qualificação" },
  { fullName: "Mariana Ferreira", email: "mariana@exemplo.pt", phone: "+351 911 888 777", country: "Portugal", city: "Coimbra", linkedin: "linkedin.com/in/marianaf", website: "", profileType: "ENI", experienceLevel: "Menos de 2 anos", interests: '["Produtos Físicos","E-commerce"]', objective: "Rendimento Adicional", legalStructure: "ENI Ativo", score: "B", status: "Reunião" },
  { fullName: "Rui Almeida", email: "rui.almeida@exemplo.pt", phone: "+351 914 555 444", country: "Portugal", city: "Braga", linkedin: "", website: "", profileType: "Investidor", experienceLevel: "Mais de 5 anos", interests: '["Investimento","Tecnologia"]', objective: "Investimento", legalStructure: "Empresa Ativa", score: "A+", status: "Documentação" },
  { fullName: "Sofia Mendes", email: "sofia.mendes@exemplo.pt", phone: "+351 915 666 333", country: "Portugal", city: "Faro", linkedin: "linkedin.com/in/sofiam", website: "agrosofia.pt", profileType: "Empresa", experienceLevel: "2 a 5 anos", interests: '["Agricultura","Produtos Físicos"]', objective: "Expansão Empresarial", legalStructure: "Empresa Ativa", score: "A", status: "Aprovado" },
  { fullName: "Tiago Ribeiro", email: "tiago@exemplo.pt", phone: "+351 916 777 222", country: "Portugal", city: "Aveiro", linkedin: "", website: "", profileType: "Empresário", experienceLevel: "2 a 5 anos", interests: '["Consultoria","Tecnologia"]', objective: "Negócio Principal", legalStructure: "Empresa Ativa", score: "B", status: "Onboarding" },
  { fullName: "Carla Sousa", email: "carla.sousa@exemplo.pt", phone: "+351 917 111 999", country: "Portugal", city: "Setúbal", linkedin: "", website: "", profileType: "Marketing Digital", experienceLevel: "Nenhuma", interests: '["Marketing"]', objective: "Rendimento Adicional", legalStructure: "Ainda Não Tenho", score: "C", status: "Novo" },
];

async function main() {
  for (const a of apps) {
    await db.application.create({ data: a });
  }
  // a sample conversation
  const first = await db.application.findFirst();
  if (first) {
    await db.conversation.create({ data: { applicationId: first.id, sender: "user", message: "Olá, gostaria de saber mais sobre o programa de parceiros." } });
    await db.conversation.create({ data: { applicationId: first.id, sender: "assistant", message: "Olá! O programa integra projetos de formação, tecnologia, marketing digital e comércio. Posso ajudar a identificar a categoria certa para si." } });
  }
  console.log("Seeded", apps.length, "applications");
}
main().catch(console.error).finally(() => db.$disconnect());
