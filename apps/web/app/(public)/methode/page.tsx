export const metadata = { title: "Méthode et confidentialité · Donnons Ensemble" };

const CONTACT = "fabienmarie+assos@gmail.com";

export default function MethodePage() {
  return (
    <article className="max-w-2xl space-y-8">
      <h1 className="text-3xl font-semibold text-foret">Méthode et confidentialité</h1>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Comment les associations sont choisies</h2>
        <p>
          Chaque association est ajoutée à la main par l'équipe de Donnons Ensemble, à partir de sources publiques
          (répertoire national des associations, base Sirene) et de sa propre page de don. Son lien de don est testé
          avant d'être publié. Une association n'est présentée que si elle propose le don en ligne.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Comment les suggestions sont calculées</h2>
        <p>
          Vos réponses sont comparées aux causes, aux valeurs et aux façons d'agir de chaque association. Les causes
          comptent pour une part, les valeurs pour une autre, les façons d'agir pour une troisième. Une question sans
          réponse n'entre pas dans le calcul. Pour chaque suggestion, la page de résultats affiche ce que vous avez en
          commun avec l'association.
        </p>
        <p>
          Aucune association ne paie pour être mieux placée, et Donnons Ensemble ne perçoit rien sur les dons.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Vos données</h2>
        <p>
          Il n'y a pas de compte à créer. Vos réponses au questionnaire restent dans l'adresse de la page de résultats :
          elles ne sont ni enregistrées ni transmises à des tiers. Le site n'utilise pas de cookie de mesure d'audience
          ni de publicité.
        </p>
        <p>
          Quand vous cliquez sur « Faire un don », vous quittez Donnons Ensemble pour la page de l'association. Ce sont
          alors ses conditions et celles de sa plateforme de paiement qui s'appliquent.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Reçus fiscaux</h2>
        <p>
          Donnons Ensemble ne peut pas garantir qu'un don ouvre droit à une réduction d'impôt. Renseignez-vous auprès de
          l'association.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Mentions légales</h2>
        <p>
          Éditeur du site : Fabien MARIE. Contact :{" "}
          <a href={`mailto:${CONTACT}`} className="text-foret underline">
            {CONTACT}
          </a>
          .
        </p>
        <p>Hébergeur : GitHub, Inc. (GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.</p>
        <p>
          Une erreur sur une association, ou vous la représentez et souhaitez modifier sa fiche ? Écrivez à{" "}
          <a href={`mailto:${CONTACT}`} className="text-foret underline">
            {CONTACT}
          </a>
          .
        </p>
      </section>
    </article>
  );
}
