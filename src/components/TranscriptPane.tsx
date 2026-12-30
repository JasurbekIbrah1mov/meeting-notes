import { useRef, useState, type FormEvent } from "react";
import { EXAMPLE_TRANSCRIPT } from "@/lib/example";
import { splitByRanges } from "@/lib/quotes";
import { MAX_TEXT_LENGTH, type MeetingNotes } from "@/lib/types";
import type { RequestState } from "./MeetingApp";

type Props = {
  text: string;
  onTextChange: (text: string) => void;
  request: RequestState;
  activeTask: number | null;
  onSubmit: () => void;
  onEdit: () => void;
};

export function TranscriptPane(props: Props) {
  const { text, onTextChange, request, activeTask, onSubmit, onEdit } = props;
  const [problem, setProblem] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isLoading = request.status === "loading";

  function changeText(value: string) {
    setProblem(null);
    onTextChange(value);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = findProblem(text);
    setProblem(found);

    if (found) textareaRef.current?.focus();
    else onSubmit();
  }

  if (request.status === "done") {
    return (
      <section className="pane transcript" aria-labelledby="transcript-title">
        <div className="pane-head">
          <h2 id="transcript-title">Текст встречи</h2>
          <button type="button" className="link" onClick={onEdit}>
            Изменить текст
          </button>
        </div>
        <MarkedTranscript text={request.text} notes={request.notes} activeTask={activeTask} />
      </section>
    );
  }

  return (
    <form className="pane transcript" onSubmit={submit} noValidate>
      <div className="pane-head">
        <h2>
          <label htmlFor="transcript">Текст встречи</label>
        </h2>
        {text === "" && (
          <button type="button" className="link" onClick={() => changeText(EXAMPLE_TRANSCRIPT)}>
            Подставить пример
          </button>
        )}
      </div>

      <textarea
        id="transcript"
        ref={textareaRef}
        value={text}
        onChange={(event) => changeText(event.target.value)}
        readOnly={isLoading}
        placeholder="Вставьте сюда расшифровку разговора"
        aria-invalid={problem !== null}
        aria-describedby={problem ? "transcript-problem" : undefined}
      />

      <div className="pane-foot">
        {problem ? (
          <p id="transcript-problem" className="problem" role="alert">
            {problem}
          </p>
        ) : (
          <p className="hint">{text ? `${text.length.toLocaleString("ru-RU")} символов` : ""}</p>
        )}
        <button type="submit" className="button" disabled={isLoading}>
          {isLoading ? "Составляем…" : "Составить резюме"}
        </button>
      </div>
    </form>
  );
}

function findProblem(text: string): string | null {
  if (text.trim() === "") return "Сначала вставьте текст встречи.";
  if (text.length > MAX_TEXT_LENGTH) {
    return `Текст длиннее ${MAX_TEXT_LENGTH.toLocaleString("ru-RU")} символов. Разделите встречу на части.`;
  }
  return null;
}

type MarkedTranscriptProps = { text: string; notes: MeetingNotes; activeTask: number | null };

/** Текст встречи, где маркером выделены фразы, из которых взяты задачи. */
function MarkedTranscript({ text, notes, activeTask }: MarkedTranscriptProps) {
  const segments = splitByRanges(
    text,
    notes.tasks.map((task) => task.source),
  );

  return (
    <div
      className="marked-text"
      tabIndex={0}
      role="region"
      aria-label="Текст встречи с отмеченными фразами"
    >
      {segments.map((segment, index) =>
        segment.tasks.length === 0 ? (
          segment.text
        ) : (
          <mark
            key={index}
            data-tasks={segment.tasks.join(" ")}
            className={activeTask !== null && segment.tasks.includes(activeTask) ? "active" : undefined}
          >
            {segment.text}
          </mark>
        ),
      )}
    </div>
  );
}
