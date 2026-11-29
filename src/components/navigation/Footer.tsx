import { Anchor, Button, Container, Group, Modal, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { DataInformation } from "./DataInformation";

export function Footer() {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <Modal
        opened={opened}
        onClose={close}
        title="Data information"
        size={"lg"}
      >
        <DataInformation />
      </Modal>

      <Container size="xl">
        <Group justify="space-between" align="center" gap="xs">
          <Button size="compact-md" variant="outline" onClick={open}>
            Data information
          </Button>
          <Text size="sm">
            &copy;2014-{new Date().getFullYear()}{" "}
            <Anchor href={"https://jbithell.com"} c="inherit" inherit>
              James Bithell
            </Anchor>
          </Text>
        </Group>
      </Container>
    </>
  );
}
