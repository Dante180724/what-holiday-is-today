import Image from "next/image";
import Link from "next/link";
import { Podkova } from "next/font/google";

const podkova = Podkova({
  subsets: ["cyrillic", "latin"],
});

export default function NotFound() {
  return (
    <section className={`flex-1 bg-white py-10 ${podkova.className}`}>
      <div className="mx-auto w-full max-w-3xl px-4 text-center">
        <div className="relative">
          <Image
            src="/caveman-404.gif"
            alt="Пещерный человек раскачивается на верёвке между двумя камнями"
            width={800}
            height={600}
            unoptimized
            priority
            className="h-auto w-full"
          />
          <h1 className="absolute inset-x-0 top-0 text-6xl font-bold text-neutral-800 sm:text-8xl">
            404
          </h1>
        </div>
        <div className="relative z-10 -mt-8 sm:-mt-14">
          <h2 className="text-2xl font-bold text-neutral-800 sm:text-3xl">
            Похоже, вы заблудились
          </h2>
          <p className="mt-2 text-lg text-neutral-600">
            Такой даты не существует
          </p>
          <Link
            href="/"
            className="mt-5 inline-block bg-[#39ac31] px-5 py-2.5 text-white transition-colors hover:bg-[#2f8f29]"
          >
            На главную
          </Link>
        </div>
      </div>
    </section>
  );
}
