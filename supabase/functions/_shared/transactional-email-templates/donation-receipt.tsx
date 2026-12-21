import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Hr, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'
import { main, container, wordmark, wordmarkSub, rule, h1, text, footer } from '../email-templates/brand.ts'

interface Props {
  donorName?: string
  amount?: string
  date?: string
  receiptNumber?: string
  giftType?: string
  isTest?: boolean
  recurring?: boolean
  foundation?: { legal_name: string; address: string; kvk: string; rsin: string; email: string }
}

const row = { ...text, margin: '0 0 6px' }

const Email = ({
  donorName,
  amount = '€75.00',
  date = '21 December 2026',
  receiptNumber = 'GARF-2026-PREVIEW',
  giftType = 'One-off gift',
  isTest = false,
  recurring = false,
  foundation = {
    legal_name: 'Stichting Global Artist Registry Foundation',
    address: "Jan Pieterszoon Coenstraat 7, 2595 WP 's-Gravenhage, The Netherlands",
    kvk: '42024490',
    rsin: '869351412',
    email: 'contact@globalartistregistry.org',
  },
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Thank you for your gift of {amount} to GARF</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={wordmark}>GARF</Text>
        <Text style={wordmarkSub}>Global Artist Registry Foundation</Text>
        <Hr style={rule} />
        <Heading style={h1}>Thank you for your gift</Heading>
        <Text style={text}>{donorName ? `Dear ${donorName},` : 'Dear supporter,'}</Text>
        <Text style={text}>
          We have received your gift. All donation proceeds support keeping archives for contemporary artists.
        </Text>
        {isTest && <Text style={text}>This was a test payment. No money was received.</Text>}
        <Section style={{ margin: '0 0 24px' }}>
          <Text style={row}>Amount: {amount}</Text>
          <Text style={row}>Date: {date}</Text>
          <Text style={row}>Gift: {giftType}</Text>
          <Text style={row}>Receipt number: {receiptNumber}</Text>
        </Section>
        <Text style={text}>
          Donations to the foundation, a Dutch stichting, are gifts and are not subject to VAT. No goods or services
          were provided in return for this gift.
        </Text>
        {recurring && (
          <Text style={text}>
            You can stop this gift at any time under “My gifts” when signed in at globalartistregistry.org, or by
            writing to {foundation.email}.
          </Text>
        )}
        <Hr style={rule} />
        <Text style={footer}>
          {foundation.legal_name} · {foundation.address} · KvK {foundation.kvk} · RSIN {foundation.rsin} ·{' '}
          {foundation.email}
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template: TemplateEntry = {
  component: Email,
  subject: (d) => `Thank you for your gift to GARF${d?.receiptNumber ? ` (receipt ${d.receiptNumber})` : ''}`,
  displayName: 'Donation receipt',
  previewData: {},
}
