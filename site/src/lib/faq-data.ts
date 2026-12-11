// Questions de la FAQ d'accueil (repli si Sanity est vide). Partage entre le
// composant FAQ (client) et le JSON-LD FAQPage de la page d'accueil (serveur).
export const QUESTIONS = [
  {
    q: "Comment se déroule une consultation ?",
    a: "Le plus simplement et naturellement possible. Mon bureau est zen et chaleureux. À vous de vous détendre. La consultation commence rapidement : des choses surprenantes, parfois difficiles à croire, seront dites. C'est normal. Je vous guide, j'éclaire votre chemin, je projette une lumière sur votre avenir. Rien n'est figé, tout peut évoluer selon vos choix.",
  },
  {
    q: "Faut-il préparer quelque chose à l'avance ?",
    a: "Non. Vous venez tel que vous êtes. Vous pouvez apporter une photo ou un document si vous voulez consulter sur une personne ou une situation précise. Sinon, je travaille directement avec vous, sans support.",
  },
  {
    q: "Puis-je consulter à distance ?",
    a: "Oui. Les consultations téléphoniques de 30 minutes sont disponibles. La précision est identique : la voyance ne dépend pas de la proximité physique. C'est idéal si vous êtes à l'Île Maurice, en métropole, ou ailleurs.",
  },
  {
    q: "Comment payer ?",
    a: "Le paiement se fait directement en ligne lors de la réservation, par carte bancaire (Visa, Mastercard, Apple Pay, Google Pay). Paiement 100% sécurisé via Stripe. Une fois le paiement effectué, vous êtes recontacté sous 24h pour confirmer votre rendez-vous et convenir du créneau.",
  },
  {
    q: "Puis-je annuler ?",
    a: "Oui, jusqu'à 24h avant la consultation, sans frais. Au-delà, l'acompte n'est pas remboursable, mais le rendez-vous peut être reporté une fois si vous me prévenez à temps.",
  },
  {
    q: "Le secret professionnel est-il garanti ?",
    a: "Absolument. Tout l'entretien est strictement confidentiel. Je n'évoque jamais ce qui se dit en consultation avec qui que ce soit. Mieux vaut consulter seul, pour vous, pour la qualité du travail.",
  },
  {
    q: "Que faire si je suis bouleversé après la consultation ?",
    a: "C'est normal. Une consultation provoque des émotions, joyeuses ou tristes : on fait remonter de vieux souvenirs, parfois des épreuves enfouies. Prenez le temps, parlez à un proche. Et soyez vraiment sûr de vous avant de prendre rendez-vous.",
  },
  {
    q: "Proposez-vous autre chose que de la voyance ?",
    a: "Oui. À la suite de nombreuses demandes de consultants souhaitant un suivi régulier, je propose désormais un accompagnement coaching de vie et développement personnel. Estime de soi, reconversion, relations, gestion des émotions, épanouissement : un espace d'écoute bienveillant et orienté action. Ce service est complémentaire à la voyance , il ne s'y substitue pas, et ne remplace pas non plus un suivi psychologique ou médical.",
  },
];

/** Questions effectivement affichees : Sanity si au moins une est remplie, sinon le repli. */
export function faqAffichee(
  sanity?: { question?: string; reponse?: string }[]
): { q: string; a: string }[] {
  const remplies = (sanity ?? [])
    .filter((x) => x?.question && x.question.trim() && x?.reponse && x.reponse.trim())
    .map((x) => ({ q: x.question!, a: x.reponse! }));
  return remplies.length > 0 ? remplies : QUESTIONS;
}
