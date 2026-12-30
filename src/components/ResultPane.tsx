import { useEffect, useState } from "react";
import { notesToText, taskTitle } from "@/lib/format";
import type { MeetingNotes, Task } from "@/lib/types";
import type { RequestState } from "./MeetingApp";

type Props = {
  request: RequestState;
  activeTask: number | null;
  onSelectTask: (index: number) => void;
  onRetry: () => void;
  onCancel: () => void;
};

export function ResultPane({ request, activeTask, onSelectTask, onRetry, onCancel }: Props) {
  return (
    <div className="pane result" aria-live="polite" aria-busy={request.status === "loading"}>
      {request.status === "idle" && <Intro />}
      {request.status === "loading" && <Loading onCancel={onCancel} />}
      {request.status === "error" && <Failure message={request.message} onRetry={onRetry} />}
      {request.status === "done" && (
        <Notes notes={request.notes} activeTask={activeTask} onSelectTask={onSelectTask} />
      )}
    </div>
  );
}

function Intro() {
  return (
    <div className="intro">
      <h2>Здесь появятся итоги</h2>
      <dl>
        <dt>Краткое резюме</dt>
        <dd>Что решили и о чём договорились, в нескольких предложениях.</dd>
        <dt>Задачи</dt>
        <dd>
          Кто что делает и к какому сроку. Если имя или срок на встрече не назвали, мы их не
          додумываем.
        </dd>
        <dt>Проверка по тексту</dt>
        <dd>У каждой задачи можно открыть фразу, из которой она взята.</dd>
      </dl>
    </div>
  );
}

const LONG_WAIT_MS = 12_000;

function Loading({ onCancel }: { onCancel: () => void }) {
  const [isLong, setIsLong] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLong(true), LONG_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="loading">
      <div className="pane-head">
        <p className="loading-text">
          {isLong ? "Длинная встреча может занять до минуты" : "Читаем встречу и ищем договорённости"}
        </p>
        <button type="button" className="link" onClick={onCancel}>
          Отменить
        </button>
      </div>
      <div className="skeleton" aria-hidden="true">
        <span />
        <span />
        <span />
        <span className="gap" />
        <span />
        <span />
      </div>
    </div>
  );
}

function Failure({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="failure" role="alert">
      <h2>Не получилось составить итоги</h2>
      <p>{message}</p>
      <p>Текст встречи сохранён, вставлять его заново не нужно.</p>
      <button type="button" className="button" onClick={onRetry}>
        Повторить
      </button>
    </div>
  );
}

type NotesProps = {
  notes: MeetingNotes;
  activeTask: number | null;
  onSelectTask: (index: number) => void;
};

function Notes({ notes, activeTask, onSelectTask }: NotesProps) {
  return (
    <>
      <section aria-labelledby="summary-title">
        <div className="pane-head">
          <h2 id="summary-title">Краткое резюме</h2>
          <CopyButton text={notesToText(notes)} />
        </div>
        <p className="summary">{notes.summary}</p>
      </section>

      <section aria-labelledby="tasks-title" className="tasks">
        <h2 id="tasks-title">Задачи</h2>
        {notes.tasks.length === 0 ? (
          <p className="no-tasks">На встрече не обсуждали задачи.</p>
        ) : (
          <ul>
            {notes.tasks.map((task, index) => (
              <TaskItem
                key={index}
                task={task}
                isActive={index === activeTask}
                onSelect={() => onSelectTask(index)}
              />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

type TaskItemProps = { task: Task; isActive: boolean; onSelect: () => void };

function TaskItem({ task, isActive, onSelect }: TaskItemProps) {
  return (
    <li className={isActive ? "active" : undefined}>
      <p className="task-title">
        {task.assignee && <strong>{task.assignee}</strong>}
        {task.assignee && " — "}
        {taskTitle(task)}
      </p>
      <div className="task-meta">
        {task.due && <span className="due">Срок: {task.due}</span>}
        {task.source ? (
          <button type="button" className="link" onClick={onSelect} aria-pressed={isActive}>
            Показать в тексте
          </button>
        ) : (
          <span className="hint">Фраза в тексте не найдена, проверьте задачу</span>
        )}
      </div>
    </li>
  );
}

function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Скопировать");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Скопировано");
    } catch {
      setLabel("Не удалось скопировать");
    }
    setTimeout(() => setLabel("Скопировать"), 2000);
  }

  return (
    <button type="button" className="link" onClick={copy}>
      {label}
    </button>
  );
}
