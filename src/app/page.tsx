import { MeetingApp } from "@/components/MeetingApp";

export default function Page() {
  return (
    <>
      <header className="topbar">
        <h1>Итоги встречи</h1>
        <p>Из расшифровки разговора в резюме и список задач</p>
      </header>
      <MeetingApp />
    </>
  );
}
