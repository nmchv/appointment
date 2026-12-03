import { LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function NotFound() {
  return (
    <section className="min-h-[60vh] flex flex-col items-center justify-center text-center">
      <Container>
        <h1 className="text-6xl md:text-9xl font-bold text-brand-text mb-4">
          404
        </h1>
        <p className="text-brand-textMuted text-lg mb-8">
          Страница не найдена
        </p>
        <LinkButton to="/">На главную</LinkButton>
      </Container>
    </section>
  );
}
