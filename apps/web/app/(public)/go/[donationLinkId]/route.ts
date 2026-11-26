import { NextResponse } from "next/server";
import { prisma, DonationVerificationStatus, EventType } from "@donnons-ensemble/db";

// Redirection tracée vers la page de don : seulement pour un lien VERIFIED.
// Le clic est compté (anonyme) ; un clic n'est pas un don.
export async function GET(request: Request, { params }: { params: Promise<{ donationLinkId: string }> }) {
  const { donationLinkId } = await params;
  const link = await prisma.donationLink.findUnique({ where: { id: donationLinkId } });

  if (!link || link.donation_verification_status !== DonationVerificationStatus.VERIFIED) {
    return NextResponse.redirect(new URL("/associations", request.url));
  }

  await prisma.event.create({
    data: { type: EventType.DONATION_LINK_CLICKED, associationId: link.associationId, donationLinkId: link.id },
  });

  return NextResponse.redirect(link.donation_url);
}
