/**
 * Tells the child how to write a fraction answer. Only the reduced
 * mixed number counts, so topics with fraction answers say so up front.
 */
export function MixedNumberHint() {
  return (
    <p className="text-base text-muted-foreground">
      Zlomek piš jako smíšené číslo v základním tvaru, např. 3 1/2.
    </p>
  )
}
