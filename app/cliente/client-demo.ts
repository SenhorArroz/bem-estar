export const accountHolder = {
    id: "titular",
    name: "Epaminondas da Silva Sauro",
    email: "epaminondas@example.test",
};

export const familyMembers = [
    { id: "marta", name: "Marta", relationship: "Cônjuge" },
    { id: "alice", name: "Alice", relationship: "Filha" },
    { id: "henrique", name: "Henrique", relationship: "Filho" },
];

export const paymentMethods = [
    { id: "pix", label: "Pix de teste" },
    { id: "cartao", label: "Cartão de teste" },
] as const;
