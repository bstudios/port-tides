import { Stack, Text } from "@mantine/core";

export function DataInformation() {
  return (
    <Stack gap="xs">
      <Text>
        High water times for Porthmadog, North Wales, United Kingdom. Times are
        UK local time (GMT in winter, BST in summer). Heights are in metres
        above chart datum. Low water times are not published for Porthmadog.
      </Text>
      <Text>
        No warranty is provided for the accuracy of data displayed. Tidal Data
        is &copy;Crown Copyright. Reproduced by permission of the Controller of
        Her Majesty's Stationery Office and the UK Hydrographic Office
        (www.ukho.gov.uk). No tidal data may be reproduced without the expressed
        permission of the UKHO licensing department.
      </Text>
    </Stack>
  );
}
