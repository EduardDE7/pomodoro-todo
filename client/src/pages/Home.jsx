import { Timer, Todo } from '@/components';

export const Home = () => {
  return (
    <main className="app__content flex-1 h-full flex flex-col">
      <div className="app__content-inner flex flex-col justify-center gap-4 md:gap-8 md:flex-row">
        <Timer />
        <Todo />
      </div>
    </main>
  );
};
