import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import { useTheme } from "@mui/material/styles";
import { appearLate } from "@/theme/motion";

const NAME_WIDTHS = ["55%", "40%", "65%", "48%", "58%", "36%", "52%"];

/** The shape of a list of ContactItems, while they load. */
export default function ContactListSkeleton() {
  const { sizes, space } = useTheme();

  return (
    <Box
      role="status"
      aria-label="Loading people"
      sx={{ display: "grid", gap: space.row, ...appearLate }}
    >
      {NAME_WIDTHS.map((width) => (
        <Box
          key={width}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: space.edge,
            p: "8px 12px",
          }}
        >
          <Skeleton
            variant="circular"
            width={sizes.avatar.md}
            height={sizes.avatar.md}
            sx={{ flexShrink: 0 }}
          />
          <Box sx={{ flex: 1 }}>
            <Skeleton width={width} sx={{ fontSize: 15 }} />
            <Skeleton width="85%" sx={{ fontSize: 13.5 }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}
