import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";

const rows = [
  ["2D companion grid", "You draw it yourself", "Usually a text list", "Yes. Each bed shows neighbours that help and neighbours to split."],
  ["Watering and harvest countdown", "You maintain the dates", "Often a generic reminder", "Yes, from the crop card for the 30 crops."],
  ["Organic-first diagnosis", "No", "Varies by app", "A symptom checker is free. Photo diagnosis is Pro. Named sprays follow the OMRI list."],
  ["Frost alerts", "You look them up", "Some apps send them", "In the US the app shows current National Weather Service conditions for your garden."],
  ["Yield and money tracker", "You can build one", "Some apps include it", "Focused on planning beds, companions and plant health."],
];

export function CompareTable() {
  return (
    <Table>
      <THead>
        <TR>
          <TH>What you need</TH>
          <TH>Spreadsheets and notes</TH>
          <TH>Generic plant apps</TH>
          <TH>CropPlot</TH>
        </TR>
      </THead>
      <TBody>
        {rows.map((row) => (
          <TR key={row[0]}>
            {row.map((cell, index) => (
              <TD
                key={cell}
                className={
                  index === 0
                    ? "whitespace-normal font-semibold text-soil-900"
                    : "max-w-xs whitespace-normal text-soil-900/80"
                }
              >
                {cell}
              </TD>
            ))}
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
