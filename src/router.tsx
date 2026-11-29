import { createRouter } from '@tanstack/react-router'

// Import the generated route tree
import { Container, Group, Text, Title } from '@mantine/core'
import { LinkButton } from './components/ui/LinkButton'
import { routeTree } from './routeTree.gen'

// Create a new router instance
export const getRouter = () => {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    defaultNotFoundComponent: () => {
    return (
      <Container py="xl">
        <Title ta="center">404 - Page not found</Title>
        <Text c="dimmed" size="lg" ta="center" my="md">
          Unfortunately, the page you requested could not be found. You may have
          mistyped the address, or the page has been moved to another URL.
        </Text>
        <Group justify="center">
          <LinkButton to="/" variant="light" size="md">
            Take me back to home page
          </LinkButton>
        </Group>
      </Container>
    )
  },
  })

  return router
}
