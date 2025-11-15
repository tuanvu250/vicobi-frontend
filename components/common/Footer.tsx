import { CardFooter } from "../ui/card";

export default function Footer () {
  return (
    <CardFooter className="w-full border-t bg-background/50 py-4 text-center text-sm text-muted-foreground">
      &copy; {new Date().getFullYear()} Vicobi. All rights reserved.
    </CardFooter>
  )
}