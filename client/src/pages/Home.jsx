import { Timer, Todo } from '@/components';

export const Home = () => {
  return (
    <main className="app__content flex-1 h-full">
      <div className="app__content-inner w-full max-w-screen-2xl mx-auto grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5">
          <Timer />
        </div>
        <div className="xl:col-span-7">
          <Todo />
        </div>
      </div>
    </main>
  );
};
