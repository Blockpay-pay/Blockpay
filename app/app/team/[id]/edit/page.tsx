import { EditRecipientForm } from "@/components/layouts/app/edit-recipient-form"

export default async function EditRecipientPage({ params }: PageProps<"/app/team/[id]/edit">) {
  const { id } = await params

  return <EditRecipientForm id={id} />
}
