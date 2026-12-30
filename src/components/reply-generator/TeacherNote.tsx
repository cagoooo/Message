import { DEFAULT_NOTE, SCENARIO_NOTES } from "@/components/reply-generator/scenario-notes";

/** 信紙還空著的時候，先寫一張小紙條給老師：一句安撫，加上這種情境的回覆重點 */
export function TeacherNote({ scenario }: { scenario: string }) {
  const note = SCENARIO_NOTES[scenario];
  const { comfort, points } = note ?? DEFAULT_NOTE;

  return (
    <div className="letter-lines font-letter" key={scenario || "default"}>
      <p>給老師：</p>
      <p>{comfort}</p>
      <p className="letter-gap">{note ? "回覆的時候，可以記得" : "接下來只要三件事"}</p>
      <ul>
        {points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p className="letter-gap text-muted-foreground">寫好的回覆會出現在這張信紙上</p>
    </div>
  );
}
