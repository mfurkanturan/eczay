import "@mantine/core/styles.css";
import {
  Badge, Blockquote, Button, Card, Checkbox, Code, Collapse, Grid, Group, MantineProvider, Paper, Select, Stack,
  Tabs, Text, Textarea, TextInput, Title, UnstyledButton, createTheme,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { ChevronRight, CircleAlert, ClipboardPaste, Info, OctagonX, PenLine } from "lucide-react";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { BULGULAR, KONTROLLER, ORNEK_YAPISTIR, SEVIYE_ETIKET, sayac, type OrnekBulgu, type Seviye } from "../ortak/veri";

const tema = createTheme({ primaryColor: "teal", defaultRadius: "md", fontFamily: "system-ui, 'Segoe UI', sans-serif" });
const RENK: Record<Seviye, string> = { engelleyici: "red", dikkat: "yellow", bilgi: "blue" };
const IKON: Record<Seviye, typeof OctagonX> = { engelleyici: OctagonX, dikkat: CircleAlert, bilgi: Info };

function BulguKart({ b }: { b: OrnekBulgu }) {
  const [acik, { toggle }] = useDisclosure(false);
  const I = IKON[b.seviye];
  return (
    <Paper withBorder p="sm" style={{ borderLeft: `4px solid var(--mantine-color-${RENK[b.seviye]}-6)` }}>
      <Group align="flex-start" wrap="nowrap" gap="xs">
        <I size={20} aria-label={SEVIYE_ETIKET[b.seviye]} style={{ flexShrink: 0, marginTop: 2 }} />
        <Stack gap={4}>
          <Text size="sm" fw={600}>{b.ilac}</Text>
          <Text size="sm">{b.mesaj}</Text>
          <Text size="sm" c="dimmed">→ {b.oneri}</Text>
          {b.taslak && <Badge variant="outline" color="orange" w="fit-content">TASLAK — ONAYSIZ</Badge>}
          <UnstyledButton onClick={toggle} aria-expanded={acik} c="teal.8" fz="sm" fw={500} mih={32}>
            <Group gap={4}><ChevronRight size={16} style={{ transform: acik ? "rotate(90deg)" : undefined }} />Neden?</Group>
          </UnstyledButton>
          <Collapse in={acik}>
            <Stack gap={4}>
              <Text size="sm" fw={500}>{b.kuralAd}</Text>
              <Text size="sm" c="dimmed">{b.kaynak} · <Code>{b.id}</Code></Text>
              {b.alinti && <Blockquote p="xs" fz="sm">{b.alinti}</Blockquote>}
            </Stack>
          </Collapse>
        </Stack>
      </Group>
    </Paper>
  );
}

function Uygulama() {
  const [isaret, setIsaret] = useState<boolean[]>(KONTROLLER.map(() => false));
  return (
    <Grid p="md" maw={1152} mx="auto" gutter="lg">
      <Grid.Col span={{ base: 12, lg: 7 }}>
        <Stack>
          <Title order={1} size="h3">Reçete Kontrol <Text span c="dimmed" size="sm">· Mantine</Text></Title>
          <Card withBorder shadow="xs" padding="lg">
            <Stack>
              <Tabs defaultValue="yapistir">
                <Tabs.List aria-label="Giriş yöntemi">
                  <Tabs.Tab value="yapistir" leftSection={<ClipboardPaste size={16} />}>Yapıştır</Tabs.Tab>
                  <Tabs.Tab value="elle" leftSection={<PenLine size={16} />}>Elle gir</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel value="yapistir" pt="sm">
                  <Stack gap="xs">
                    <Textarea label="Reçete ekranından kopyalanan metin" defaultValue={ORNEK_YAPISTIR} autosize minRows={4} ff="monospace" />
                    <Button w="fit-content">Ayrıştır ve ekle</Button>
                  </Stack>
                </Tabs.Panel>
                <Tabs.Panel value="elle" pt="sm">
                  <Group grow><TextInput aria-label="İlaç adı veya barkod" placeholder="ör. sitagliptin" /><TextInput aria-label="Doz" placeholder="1x1" maw={100} /></Group>
                </Tabs.Panel>
              </Tabs>
              <Group grow align="flex-start">
                <Select label="Rapor türü" placeholder="Seçin…" data={[{ value: "uzman", label: "Uzman hekim raporu" }, { value: "heyet", label: "Sağlık kurulu (heyet) raporu" }]} />
                <TextInput label="Raporu düzenleyen branş" defaultValue="Dermatoloji" />
              </Group>
            </Stack>
          </Card>
        </Stack>
      </Grid.Col>
      <Grid.Col span={{ base: 12, lg: 5 }}>
        <Card withBorder shadow="xs" padding="lg" component="aside" aria-label="Sonuç" style={{ position: "sticky", top: 16 }}>
          <Stack>
            <Group gap="xs">
              <Title order={2} size="h4" mr="auto">Sonuç</Title>
              <Badge color="red">{sayac("engelleyici")} engelleyici</Badge>
              <Badge color="yellow" c="dark">{sayac("dikkat")} dikkat</Badge>
              <Badge color="blue">{sayac("bilgi")} bilgi</Badge>
            </Group>
            {BULGULAR.map((b) => <BulguKart key={b.id} b={b} />)}
            <Title order={3} size="h5">Elle kontrol <Text span c="dimmed" size="sm">{isaret.filter(Boolean).length}/{KONTROLLER.length}</Text></Title>
            {KONTROLLER.map((k, i) => (
              <Checkbox key={k} size="md" label={k} checked={isaret[i]} onChange={(e) => { const v = e.currentTarget.checked; setIsaret((a) => a.map((x, j) => (j === i ? v : x))); }} />
            ))}
          </Stack>
        </Card>
      </Grid.Col>
    </Grid>
  );
}

createRoot(document.getElementById("kok")!).render(
  <MantineProvider theme={tema}><Uygulama /></MantineProvider>,
);
