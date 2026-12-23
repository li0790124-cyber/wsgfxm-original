import { describe, expect, it } from "vitest";
import { findPersonHistory } from "./personHistory";

const stay = (person: Record<string, string>) => ({ person });

describe("person history lookup", () => {
  it("loads all seven fields from the latest matching stay snapshot", () => {
    const history = findPersonHistory(
      "李慧怡",
      [stay({ name: "李慧怡", centerName: "信披合规中心", department: "法务部", gender: "女", category: "己审批长住员工", positionName: "法务专员", rankName: "P5" })],
      [],
    );
    expect(history).toEqual({
      name: "李慧怡",
      centerName: "信披合规中心",
      department: "法务部",
      gender: "女",
      category: "己审批长住员工",
      positionName: "法务专员",
      rankName: "P5",
    });
  });

  it("fills blanks from older stays and the people archive without mixing other names", () => {
    const history = findPersonHistory(
      "陈郭静",
      [
        stay({ name: "陈郭静", centerName: "", department: "应用开发部", gender: "男", category: "", positionName: "工程师", rankName: "" }),
        stay({ name: "陈郭静", centerName: "研究院", department: "", gender: "", category: "新员工(普通)", positionName: "", rankName: "" }),
        stay({ name: "陈郭静怡", centerName: "他处", department: "他部", gender: "女", category: "外部合作入住人员", positionName: "其他", rankName: "P9" }),
      ],
      [{ name: "陈郭静", centerName: "", department: "", gender: "", category: "", positionName: "", rankName: "P6" }],
    );
    expect(history).toEqual({
      name: "陈郭静",
      centerName: "研究院",
      department: "应用开发部",
      gender: "男",
      category: "新员工(普通)",
      positionName: "工程师",
      rankName: "P6",
    });
  });

  it("uses the people archive when no stay history exists and trims placeholder values", () => {
    const history = findPersonHistory(
      " 王五 ",
      [],
      [{ name: "王五", centerName: "未填写", department: "未分类", gender: "未知", category: "未分类", positionName: "  ", rankName: "P3" }],
    );
    expect(history).toEqual({
      name: "王五",
      centerName: "",
      department: "",
      gender: "",
      category: "",
      positionName: "",
      rankName: "P3",
    });
  });

  it("returns null when the name is blank or has no history", () => {
    expect(findPersonHistory("  ", [stay({ name: "李慧怡" })], [])).toBeNull();
    expect(findPersonHistory("不存在", [stay({ name: "李慧怡" })], [{ name: "李慧怡" }])).toBeNull();
  });

  it("keeps history snapshots immutable when the loaded values are edited", () => {
    const snapshot = { name: "李慧怡", centerName: "信披合规中心", department: "法务部", gender: "女", category: "己审批长住员工", positionName: "法务专员", rankName: "P5" };
    const history = findPersonHistory("李慧怡", [stay(snapshot)], []);
    expect(history).not.toBeNull();
    history!.department = "修改后的部门";
    history!.positionName = "修改后的岗位";
    history!.rankName = "P7";
    expect(snapshot.department).toBe("法务部");
    expect(snapshot.positionName).toBe("法务专员");
    expect(snapshot.rankName).toBe("P5");
  });
});
