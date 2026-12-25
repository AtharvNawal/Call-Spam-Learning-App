import { Both, Button } from "./ui";

export function EndScreen({ onHome }: { onHome: () => void }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-bold">
        <Both hi="अभ्यास पूरा हुआ" en="Practice complete" />
      </h2>
      <div className="rounded-2xl border border-current/20 p-4">
        <Both
          hi="अगर आपके साथ सच में धोखा हुआ है, तो तुरंत 1930 पर call कीजिए।"
          en="If you have really been cheated, call 1930 at once."
        />
        <p className="mt-3 flex flex-col gap-2">
          <a className="underline" href="tel:1930">
            Helpline: 1930
          </a>
          <a className="underline" href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">
            cybercrime.gov.in
          </a>
        </p>
      </div>
      <Button onClick={onHome}>Back to the start</Button>
    </section>
  );
}
