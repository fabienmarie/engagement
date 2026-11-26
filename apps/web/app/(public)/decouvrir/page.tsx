import { prisma } from "@donnons-ensemble/db";

export const dynamic = "force-dynamic";

// Questionnaire lu depuis la base. Le calcul des résultats (matching) arrive à l'étape suivante.
export default async function DecouvrirPage() {
  const questions = await prisma.question.findMany({
    where: { active: true },
    orderBy: { position: "asc" },
    include: { options: { orderBy: { position: "asc" } } },
  });

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-foret">Ce qui compte pour vous</h1>
        <p className="mt-2">Toutes les questions sont facultatives.</p>
      </header>

      <form className="space-y-6">
        {questions.map((q) => (
          <fieldset key={q.id} className="rounded-2xl border border-sable bg-white p-6">
            <legend className="px-1 text-lg font-semibold">{q.title}</legend>
            {q.help && <p className="mt-1 text-sm text-encre/70">{q.help}</p>}
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {q.options.map((o) => (
                <label
                  key={o.id}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-sable px-4 py-3 has-[:checked]:border-foret has-[:checked]:bg-sauge-clair"
                >
                  <input type={q.multiple ? "checkbox" : "radio"} name={q.id} value={o.id} className="accent-foret" />
                  {o.label}
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <button
          type="button"
          disabled
          className="rounded-full bg-foret px-6 py-3 font-medium text-creme opacity-50"
        >
          Voir mes associations (bientôt)
        </button>
      </form>
    </div>
  );
}
