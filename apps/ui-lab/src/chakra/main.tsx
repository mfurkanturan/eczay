import {
  Badge, Blockquote, Box, Button, Card, ChakraProvider, Checkbox, Code, Collapsible, Field, Flex, Grid, Heading, HStack,
  Input, NativeSelect, Stack, Tabs, Text, Textarea, defaultSystem,
} from "@chakra-ui/react";
import { ChevronRight, CircleAlert, ClipboardPaste, Info, OctagonX, PenLine } from "lucide-react";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { BULGULAR, KONTROLLER, ORNEK_YAPISTIR, SEVIYE_ETIKET, sayac, type Seviye } from "../ortak/veri";

const RENK: Record<Seviye, string> = { engelleyici: "red", dikkat: "yellow", bilgi: "blue" };
const IKON: Record<Seviye, typeof OctagonX> = { engelleyici: OctagonX, dikkat: CircleAlert, bilgi: Info };

function Uygulama() {
  const [isaret, setIsaret] = useState<boolean[]>(KONTROLLER.map(() => false));
  return (
    <Grid templateColumns={{ base: "1fr", lg: "1fr 440px" }} gap="6" p="4" maxW="6xl" mx="auto" fontFamily="system-ui, 'Segoe UI', sans-serif">
      <Stack gap="4">
        <Heading as="h1" size="xl">Reçete Kontrol <Text as="span" fontSize="sm" color="fg.muted">· Chakra UI</Text></Heading>
        <Card.Root variant="outline">
          <Card.Body gap="4">
            <Tabs.Root defaultValue="yapistir" variant="enclosed">
              <Tabs.List aria-label="Giriş yöntemi">
                <Tabs.Trigger value="yapistir"><ClipboardPaste size={16} />Yapıştır</Tabs.Trigger>
                <Tabs.Trigger value="elle"><PenLine size={16} />Elle gir</Tabs.Trigger>
              </Tabs.List>
              <Tabs.Content value="yapistir">
                <Stack gap="2">
                  <Field.Root>
                    <Field.Label>Reçete ekranından kopyalanan metin</Field.Label>
                    <Textarea defaultValue={ORNEK_YAPISTIR} rows={4} fontFamily="mono" />
                  </Field.Root>
                  <Button colorPalette="teal" w="fit-content">Ayrıştır ve ekle</Button>
                </Stack>
              </Tabs.Content>
              <Tabs.Content value="elle">
                <HStack><Input aria-label="İlaç adı veya barkod" placeholder="ör. sitagliptin" /><Input aria-label="Doz" placeholder="1x1" w="24" /></HStack>
              </Tabs.Content>
            </Tabs.Root>
            <Grid templateColumns={{ base: "1fr", sm: "1fr 1fr" }} gap="3">
              <Field.Root>
                <Field.Label>Rapor türü</Field.Label>
                <NativeSelect.Root>
                  <NativeSelect.Field placeholder="Seçin…">
                    <option value="uzman">Uzman hekim raporu</option>
                    <option value="heyet">Sağlık kurulu (heyet) raporu</option>
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>Raporu düzenleyen branş</Field.Label>
                <Input defaultValue="Dermatoloji" />
              </Field.Root>
            </Grid>
          </Card.Body>
        </Card.Root>
      </Stack>

      <Card.Root variant="outline" as="aside" aria-label="Sonuç" position={{ lg: "sticky" }} top="4" alignSelf="start">
        <Card.Body gap="4">
          <Flex gap="2" wrap="wrap" align="center">
            <Heading as="h2" size="lg" mr="auto">Sonuç</Heading>
            {(["engelleyici", "dikkat", "bilgi"] as Seviye[]).map((s) => (
              <Badge key={s} colorPalette={RENK[s]} variant="solid">{sayac(s)} {s}</Badge>
            ))}
          </Flex>
          {BULGULAR.map((b) => {
            const I = IKON[b.seviye];
            return (
              <Box key={b.id} borderWidth="1px" borderLeftWidth="4px" borderLeftColor={`${RENK[b.seviye]}.500`} rounded="md" p="3">
                <HStack align="flex-start" gap="2">
                  <Box flexShrink={0} mt="0.5"><I size={20} aria-label={SEVIYE_ETIKET[b.seviye]} /></Box>
                  <Stack gap="1" fontSize="sm">
                    <Text fontWeight="semibold">{b.ilac}</Text>
                    <Text>{b.mesaj}</Text>
                    <Text color="fg.muted">→ {b.oneri}</Text>
                    {b.taslak && <Badge variant="outline" colorPalette="orange" w="fit-content">TASLAK — ONAYSIZ</Badge>}
                    <Collapsible.Root>
                      <Collapsible.Trigger asChild>
                        <Button variant="plain" size="sm" px="0" color="teal.700"><ChevronRight size={16} />Neden?</Button>
                      </Collapsible.Trigger>
                      <Collapsible.Content>
                        <Stack gap="1">
                          <Text fontWeight="medium">{b.kuralAd}</Text>
                          <Text color="fg.muted">{b.kaynak} · <Code>{b.id}</Code></Text>
                          {b.alinti && <Blockquote.Root><Blockquote.Content>{b.alinti}</Blockquote.Content></Blockquote.Root>}
                        </Stack>
                      </Collapsible.Content>
                    </Collapsible.Root>
                  </Stack>
                </HStack>
              </Box>
            );
          })}
          <Heading as="h3" size="md">Elle kontrol <Text as="span" fontSize="sm" color="fg.muted">{isaret.filter(Boolean).length}/{KONTROLLER.length}</Text></Heading>
          {KONTROLLER.map((k, i) => (
            <Checkbox.Root key={k} checked={isaret[i]} onCheckedChange={(e) => setIsaret((a) => a.map((x, j) => (j === i ? e.checked === true : x)))} alignItems="flex-start" colorPalette="teal">
              <Checkbox.HiddenInput />
              <Checkbox.Control />
              <Checkbox.Label fontWeight="normal">{k}</Checkbox.Label>
            </Checkbox.Root>
          ))}
        </Card.Body>
      </Card.Root>
    </Grid>
  );
}

createRoot(document.getElementById("kok")!).render(
  <ChakraProvider value={defaultSystem}><Uygulama /></ChakraProvider>,
);
