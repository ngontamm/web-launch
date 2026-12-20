import { describe, expect, it } from "vitest";

import { htmlToRows, mergeGuests, rowsToGuests, syncGuests, textToRows } from "@/lib/guest-import";

describe("reading a guest sheet", () => {
  it("matches columns by their header names, in any order", () => {
    const guests = rowsToGuests(
      textToRows('Tên khách mời,Lời nhắn,Mã,Giờ hẹn\n"Trần, Thảo",Nhớ đến nha,thao-27,09:00 – 10:00\n'),
    );
    expect(guests).toEqual([
      { code: "THAO27", name: "Trần, Thảo", note: "Nhớ đến nha", time: "09:00 – 10:00" },
    ]);
  });
  it("reads code, name, time, note in order when there is no header", () => {
    expect(rowsToGuests(textToRows("HUY27\tLê Gia Huy\t10:00\tHẹn ở cổng"))).toEqual([
      { code: "HUY27", name: "Lê Gia Huy", time: "10:00", note: "Hẹn ở cổng" },
    ]);
  });
  it("reads a Google Sheet saved as a web page, with the owner's column names", () => {
    const html =
      "<table><thead><tr><th></th><th>A</th></tr></thead><tbody>" +
      "<tr><th>1</th><td>TT</td><td>TÊN</td><td>DIỆN</td><td>GIỜ MỜI</td><td>CODE</td><td>LỜI NGỎ</td></tr>" +
      "<tr><th>2</th><td>1</td><td>Tuyết Nhi</td><td>LAB</td><td>10h30 - 12h00</td><td>tuyetnhi</td><td>Nhớ đến<br>nha</td></tr>" +
      "<tr><th>3</th><td>2</td><td>Hoan</td><td>GHA</td><td>11h30 - 13h00</td><td></td><td></td></tr>" +
      "</tbody></table>";
    expect(rowsToGuests(htmlToRows(html))).toEqual([
      { code: "TUYETNHI", name: "Tuyết Nhi", time: "10h30 - 12h00", note: "Nhớ đến nha" },
    ]);
  });
  it("skips rows without a code", () => {
    expect(rowsToGuests([["code", "name"], ["", "Không mã"], ["A1", "Có mã"]])).toHaveLength(1);
  });
});

describe("uploading a sheet again", () => {
  const onSite = [
    { code: "A1", name: "An", time: "09:00", note: "" },
    { code: "B2", name: "Bình", time: "10:00", note: "" },
  ];
  const file = [
    { code: "A1", name: "An", time: "09:30", note: "" },
    { code: "C3", name: "Chi", time: "11:00", note: "" },
  ];
  it("makes the site list exactly the file: adds, updates and removes guests no longer in it", () => {
    const result = syncGuests(onSite, file);
    expect(result).toMatchObject({ added: 1, updated: 1, unchanged: 0, removed: 1 });
    expect(result.guests.map((g) => `${g.code} ${g.time}`)).toEqual(["A1 09:30", "C3 11:00"]);
  });
  it("changes nothing when the file is the same as the site", () => {
    expect(syncGuests(onSite, onSite)).toMatchObject({ added: 0, updated: 0, unchanged: 2, removed: 0 });
  });
  it("keeps everyone when pasted rows are merged instead", () => {
    const result = mergeGuests(onSite, file);
    expect(result.removed).toBe(0);
    expect(result.guests.map((g) => g.code).sort()).toEqual(["A1", "B2", "C3"]);
  });
});
