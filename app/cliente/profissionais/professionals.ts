import type { StaticImageData } from "next/image";
import jacintoPortrait from "../../../public/jacinto-dores.webp";

type Professional = {
    id: string;
    name: string;
    specialty: string;
    rating: string;
    modality: string;
    price: string;
    service: { name: string; duration: string };
    photo?: { src: StaticImageData | string; alt: string };
    profileHref?: string;
};

const jacintoReviews = [
    { name: "Marina A.", rating: 1, comment: "Ele deveria ter o CRM caçado." },
    { name: "Rafael M.", rating: 2, comment: "Pior médico que já vi em todos os meus anos nessa indústria vital." },
    { name: "Carlos E.", rating: 1, comment: "Pesquisou meus sintomas no Google na minha frente e ainda clicou no primeiro anúncio." },
    { name: "Fernanda L.", rating: 1, comment: "A consulta durou 42 segundos e ele nem olhou na minha cara, só carimbou uma receita de dipirona." },
    { name: "Lucas T.", rating: 2, comment: "Falei que estava com dor no joelho esquerdo e ele engessou o meu braço direito." },
    { name: "Beatriz S.", rating: 1, comment: "Olhou meu raio-X de cabeça para baixo e disse que eu estava com um quadro grave de gravidade." },
    { name: "Thiago R.", rating: 1, comment: "Me receitou um remédio que saiu de linha em 1998. O farmacêutico riu da minha cara." },
    { name: "Juliana P.", rating: 2, comment: "Fiquei 4 horas na sala de espera para ele me dizer que minha dor nas costas é 'falta de alongamento e fé'." },
    { name: "Roberto G.", rating: 1, comment: "Atendeu uma ligação da mãe dele no meio do exame e pediu para eu segurar o estetoscópio." },
    { name: "Camila N.", rating: 1, comment: "Disse que minha alergia era frescura e recomendou tomar sol ao meio-dia sem protetor." },
    { name: "Pedro H.", rating: 2, comment: "A letra da receita parecia um eletrocardiograma de alguém tendo um infarto. Nem a farmácia entendeu." },
    { name: "Amanda C.", rating: 1, comment: "Perguntei se o tratamento tinha efeitos colaterais e ele respondeu 'só se você tiver azar'." },
    { name: "Gabriel F.", rating: 1, comment: "Entrei com uma gripe leve e saí com encaminhamento para um exorcista e três exames de sangue." },
    { name: "Larissa V.", rating: 2, comment: "Ficou jogando paciência no computador enquanto eu descrevia minha enxaqueca." },
    { name: "Marcelo D.", rating: 1, comment: "Confundiu meu prontuário com o de outro paciente e tentou me dar alta de uma cirurgia que eu nunca fiz." },
    { name: "Patrícia B.", rating: 1, comment: "Disse que o meu exame deu 'alterado', mas que ele estava com preguiça de explicar o motivo." },
    { name: "Bruno K.", rating: 2, comment: "A sala dele tem mais diplomas falsos na parede do que equipamentos médicos." },
    { name: "Renata O.", rating: 1, comment: "Me deu um atestado de 15 minutos para uma extração de siso. Um verdadeiro poeta da medicina." },
    { name: "Diego W.", rating: 1, comment: "Recomendou que eu bebesse 5 litros de água por hora para curar uma torção no tornozelo." },
    { name: "Vanessa M.", rating: 2, comment: "Chamou o enfermeiro para perguntar onde ficava o fígado antes de me examinar." },
    { name: "André S.", rating: 1, comment: "Cobrou o retorno da consulta sendo que na primeira vez ele só me mandou voltar depois." },
    { name: "Letícia R.", rating: 1, comment: "Disse que minha pressão estava 'ótima para um astronauta', mas eu estava quase desmaiando." },
    { name: "Felipe J.", rating: 2, comment: "O único diagnóstico preciso dele foi adivinhar que eu ia reclamar do atendimento." },
    { name: "Natália Q.", rating: 1, comment: "Tentou me vender um curso de coaching quântico no final da consulta." },
    { name: "Rodrigo Z.", rating: 1, comment: "Usa um estetoscópio de brinquedo e acha que ninguém percebe." },
    { name: "Tatiana L.", rating: 2, comment: "Me mandou fazer repouso absoluto, mas se recusou a dar atestado para o trabalho." },
    { name: "Gustavo A.", rating: 1, comment: "Falei que estava com insônia e ele começou a ler a bula de um remédio em voz alta até eu dormir." },
    { name: "Bianca E.", rating: 1, comment: "Mediu minha febre encostando a mão na minha testa por cima do meu boné." },
    { name: "Vinícius P.", rating: 2, comment: "Se o Dr. Jacinto disser que você vai viver, já pode ir preparando o testamento." },
    { name: "Helena G.", rating: 1, comment: "Saí do consultório com mais dúvidas, mais dor e menos dinheiro do que quando entrei." },
];
const averageRating = jacintoReviews.reduce((sum, review) => sum + review.rating, 0) / jacintoReviews.length;

export const jacintoDores = {
    id: "1",
    name: "Jacinto Dores",
    specialty: "Médico Geral",
    rating: averageRating.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    modality: "Presencial",
    price: "R$ 120,00",
    photo: { src: jacintoPortrait, alt: "Retrato fictício do Dr. Jacinto Dores" },
    profileHref: "/clientes/profissionais/1",
    registration: "CRM-MG 40028922",
    bio: "O Dr. Jacinto Dores atende em no que o paciente precisar, com foco em consultas de avaliação e acompanhamento da saúde e do bem estar.",
    location: "Policlínica Nunca Mais Eu Bebo, Ressaquinha (MG)",
    service: { name: "Consulta Geral", duration: "40 minutos" } ,
    reviews: jacintoReviews,
};

export const professionals: Professional[] = [
    jacintoDores,
    { id: "2", name: "Ana Martins", specialty: "Nutricionista", rating: "1", modality: "Online", price: "R$ 90,00", service: { name: "Consulta de nutrição", duration: "40 minutos" } },
    { id: "3", name: "Rafael Costa", specialty: "Fisioterapeuta", rating: "4", modality: "Presencial", price: "R$ 110,00", service: { name: "Sessão de fisioterapia", duration: "50 minutos" } },
];
