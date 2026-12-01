import { BASE_PATH } from "@/lib/base-path";
import { STEPS } from "@/lib/questionnaire";

export const metadata = { title: "Ce qui compte pour vous · Donnons Ensemble" };

// Le formulaire envoie les réponses dans l'adresse de la page de résultats : rien n'est enregistré.
export default function DecouvrirPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-foret">Ce qui compte pour vous</h1>
        <p className="mt-2">Toutes les questions sont facultatives. Vos réponses ne sont pas enregistrées.</p>
      </header>

      <form action={`${BASE_PATH}/resultats/`} method="get" className="space-y-6">
        {STEPS.map((step) => (
          <fieldset key={step.id} className="rounded-2xl border border-sable bg-white p-6">
            <legend className="px-1 text-lg font-semibold">{step.title}</legend>
            {step.multiple && <p className="mt-1 text-sm text-encre/70">Plusieurs choix possibles.</p>}
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {step.options.map((o) => (
                <label
                  key={o.id}
                  className={`flex items-center gap-3 rounded-xl border border-sable px-4 py-3 has-[:checked]:border-foret has-[:checked]:bg-sauge-clair ${
                    o.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                  }`}
                >
                  <input
                    type={step.multiple ? "checkbox" : "radio"}
                    name={step.id}
                    value={o.id}
                    disabled={o.disabled}
                    className="accent-foret"
                  />
                  <span>
                    {o.label}
                    {o.note && <span className="block text-xs text-encre/70">{o.note}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <button type="submit" className="rounded-full bg-foret px-6 py-3 font-medium text-creme hover:bg-foret-fonce">
          Voir mes associations
        </button>
      </form>
    </div>
  );
}
