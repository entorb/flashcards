import { quasarMocks, quasarProvide, quasarStubs } from "@flashcards/shared/test-utils"
import { mount } from "@vue/test-utils"
import { beforeEach, describe, expect, it, vi } from "vitest"
import AppFooter from "./AppFooter.vue"

const { mockStatsRead } = vi.hoisted(() => ({
  mockStatsRead: vi.fn(),
}))

vi.mock("../utils/stats", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../utils/stats")>()
  return {
    ...actual,
    statsRead: mockStatsRead,
  }
})

const mountOptions = {
  global: {
    mocks: quasarMocks,
    provide: quasarProvide,
    stubs: quasarStubs,
  },
}

describe("AppFooter", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("mounts with basePath prop without errors", async () => {
    mockStatsRead.mockResolvedValue(null)
    const wrapper = mount(AppFooter, {
      props: { basePath: "/1x1/" },
      ...mountOptions,
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.exists()).toBe(true)
  })

  it("stats div is hidden when statsRead returns null", async () => {
    mockStatsRead.mockResolvedValue(null)
    const wrapper = mount(AppFooter, {
      props: { basePath: "/1x1/" },
      ...mountOptions,
    })
    // wait for onMounted async to resolve
    await new Promise((resolve) => setTimeout(resolve, 0))
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).not.toContain("Spiele gespielt")
  })

  it("stats div is visible when statsRead returns 1000 games", async () => {
    mockStatsRead.mockResolvedValue({ accesscounts: 1000, accesscounts7: 0, firstaccess: "" })
    const wrapper = mount(AppFooter, {
      props: { basePath: "/1x1/" },
      ...mountOptions,
    })
    await new Promise((resolve) => setTimeout(resolve, 0))
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain("Spiele gespielt")
  })

  it("contact link href contains basePath", async () => {
    mockStatsRead.mockResolvedValue(null)
    const wrapper = mount(AppFooter, {
      props: { basePath: "/voc/" },
      ...mountOptions,
    })
    await wrapper.vm.$nextTick()
    const links = wrapper.findAll("a")
    const contactLink = links.find((l) => l.text() === "by Torben")
    expect(contactLink?.attributes("href")).toContain("/voc/")
  })

  it("renders Home, Disclaimer and GitHub links", async () => {
    mockStatsRead.mockResolvedValue(null)
    const wrapper = mount(AppFooter, {
      props: { basePath: "/1x1/" },
      ...mountOptions,
    })
    await wrapper.vm.$nextTick()
    const hrefs = wrapper.findAll("a").map((a) => a.attributes("href"))
    expect(hrefs).toContain("https://entorb.net/flashcards/")
    expect(hrefs).toContain("https://entorb.net/impressum.php")
    expect(hrefs).toContain("https://github.com/entorb/flashcards")
  })
})
