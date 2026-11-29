# PostWise Postal Data Sources & Attribution

## Primary Data Sources

1. **Open Government Data (OGD) Platform India — data.gov.in**
   - **Dataset:** All India Pincode Directory (Department of Posts)
   - **Publisher:** Department of Posts, Ministry of Communications, Government of India
   - **Portal:** https://data.gov.in/

2. **India Post Official PIN Code Directory**
   - **Portal:** https://www.indiapost.gov.in/VAS/Pages/findpincode.aspx
   - **Fields referenced:** Post Office Name, 6-digit PIN Code, Office Type (`HO` / `SO` / `BO`), Delivery Status (`Delivery` / `Non-Delivery`), Postal Division, Postal Region, Postal Circle, Taluk / Sub-district, District, State / Union Territory.

## License & Attribution

- **License:** Government Open Data License - India (**GODL-India**)
- **Terms:** https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf
- **Attribution:** Contains data sourced from the Open Government Data (OGD) Platform India (data.gov.in), published by the Department of Posts, Government of India under the Government Open Data License - India (GODL-India).

## Dataset Scope & Limitations

- The bundled offline dataset in `src/data/postalRecords.ts` is a curated subset covering major metropolitan areas, state and union territory capitals, regional centres, and representative Branch Offices (`BO`) across all 8 Indian postal zones (PIN prefixes `1` through `8`).
- Multiple post offices can share a single 6-digit PIN code; the dataset models this as a one-to-many relationship.
- **Important Disclaimer:** Postal PIN-code lookup and verification confirm postal-area, district, and state consistency against bundled India Post records. They do **not** verify street-level, building-level, or last-mile physical deliverability.
