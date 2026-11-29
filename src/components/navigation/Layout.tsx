import { Container, Group, Title } from "@mantine/core";
import React from "react";
import { Footer } from "./Footer";
import classes from "./Layout.module.css";

/**
 * One set of markup for every screen size, laid out with CSS. Choosing between
 * a mobile and a desktop tree in JavaScript meant the server always sent the
 * mobile one and desktop visitors watched it swap after hydration.
 */
export default function Layout({
  children,
  title,
  headerButtons,
}: {
  children: React.ReactNode;
  headerButtons?: React.ReactNode;
  title?: string;
}) {
  return (
    <div className={classes.page}>
      {title ? (
        <header className={classes.header}>
          <Container size="xl" className={classes.headerInner}>
            <Title size="h2" order={1} className={classes.title}>
              {title}
            </Title>
            {headerButtons ? (
              <Group justify="center" gap="xs" wrap="nowrap">
                {headerButtons}
              </Group>
            ) : null}
          </Container>
        </header>
      ) : null}
      <main className={classes.main}>
        <Container size="xl">{children}</Container>
      </main>
      <footer className={classes.footer}>
        <Footer />
      </footer>
    </div>
  );
}
