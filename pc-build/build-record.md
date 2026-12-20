# Gaming PC Build Record

October 2026

PC name: PowerHouse. Built 4 to 5 October 2026 in Riyadh. This is the reference copy for warranty claims, future upgrades and troubleshooting.

## Parts and prices

Seven parts were bought for this build, 8,225 SAR in total: the graphics card (3,800) before the build, the RAM used (1,100), and the rest new on Amazon.sa in late September and early October 2026. The SSD and the Lenovo monitor were already owned. Two peripherals followed in November 2026: a Gigabyte MO27Q28GR OLED monitor from Amazon.sa (1,899) and a Keychron K3 HE keyboard from AliExpress ($81.77, about 307). A Corsair RS120 ARGB rear exhaust fan (29) was added the same month, which brings everything to about 10,460 SAR.

| Part | Model | Price (SAR) | Notes |
| --- | --- | --- | --- |
| CPU | AMD Ryzen 7 9800X3D, 8 cores, 120 W | 1,700 | Boosts to about 5.2 GHz; idles at 30 to 33 °C in BIOS |
| Motherboard | ASUS Prime B850M-A WiFi (mATX) | 649 | Wi-Fi 6E MediaTek MT7922, Realtek 2.5 GbE, 3 M.2 slots |
| RAM | Corsair Dominator Platinum RGB DDR5, 1 x 32 GB, DDR5-5200 CL40 (40-40-40-77, 1.25 V), part no. CMT64GX5M2B5200C40 | 1,100 (used) | Single stick in slot A2, so single-channel for now |
| Graphics card | PNY GeForce RTX 5070 Ti 16 GB ARGB OC, part VCG5070T16TFXXPB1-O | 3,800 | 299.5 x 120 x 59.6 mm, 2.98 slots, one 16-pin (12V-2x6) connector |
| Cooler | Cooler Master MasterLiquid PL240 Flux, white, 240 mm AIO | 284.98 | Radiator at the top as exhaust, MasterGel Pro paste in an X |
| Case | Cooler Master Elite 302, white, mATX | 312 | 300 plus 12 delivery; three front intake fans included |
| Power supply | ASUS TUF Gaming 750W Gold Evo, ATX 3.1 | 379 | Native 12V-2x6 cable feeds the GPU; 8-year warranty |
| SSD | SK hynix 1 TB NVMe, HFS001TDE9X084N | owned | In M.2\_1 under the board's heatsink |
| Monitor | Lenovo Legion 27" 2560 x 1440, 180 Hz, FreeSync | owned | Connected by DisplayPort to the graphics card |
| OLED monitor | Gigabyte MO27Q28GR, 27" 2560 x 1440, 280 Hz, glossy tandem WOLED | 1,899 | Bought on Amazon.sa, November 2026; speakers, USB-C and KVM built in |
| Keyboard | Keychron K3 HE, low-profile 75% with magnetic (Hall effect) switches | about 307 ($81.77) | Bought on AliExpress, November 2026; 2.4 GHz dongle, Bluetooth and USB-C; priced at 3.75 SAR per dollar |
| Rear exhaust fan | Corsair RS120 ARGB, white, 120 mm PWM | 29 | Bought November 2026; fitted at the rear as exhaust on CHA\_FAN1, lights on an ADD\_GEN2 header |

The RAM was bought second-hand; every other price is new retail.

## BIOS and firmware

The board runs BIOS 1681 (22 June 2026, AGESA ComboAM5 PI 1.3.0.1b), flashed on 4 October 2026 with EZ Flash 3 from a FAT32 USB stick; it shipped with 1078. Version 1804 (21 September 2026) was already out and is the next one to apply.

| Setting | State |
| --- | --- |
| Memory profile (DOCP) | Enabled: DDR5-5200 40-40-40-77-2N, 1.25 V |
| Resizable BAR | On (confirm in the NVIDIA App under System) |
| fTPM | Reset accepted (pressed Y) on first boot; Secure Boot left at default |
| Fan profile | Standard. Idle readings on 14 November 2026: CPU\_FAN 553 rpm, CHA\_FAN1 596 rpm (rear exhaust), CHA\_FAN2 967 rpm (front case fans), AIO\_PUMP 9,121 rpm |
| Idle temperatures in BIOS | CPU 30 to 33 °C, motherboard 28 to 29 °C |
| Boot order | UEFI; the Windows drive is the only internal disk |

Still to change, next time in the BIOS: Tool, ASUS DriverHub to Disabled (it reinstalls its downloader at every boot otherwise), the Armoury Crate auto-install option to Disabled, and a quieter curve for the three case fans in Q-Fan. Headers in use: pump on AIO\_PUMP, radiator fans on CPU\_FAN, front case fans on CHA\_FAN2, rear exhaust fan on CHA\_FAN1, RAM in A2, SSD in M.2\_1, CPU power on the 8-pin only.

If a future BIOS update shows the "New CPU installed, fTPM/PSP NV corrupted" screen again, press Y. With a Microsoft account and device encryption on, Windows may then ask for the BitLocker recovery key once; it lives in the Microsoft account under Devices.

## Windows install

Windows 11 Pro (26H2, build 26300.9530 after the September preview update KB5324093) was clean-installed on 4 October 2026 onto the 1 TB SK hynix drive, with a local account.

- Installer: Microsoft's Media Creation Tool on a 64 GB "Generic Flash-Disk" USB stick (second attempt; see Problems below). The stick still holds a working installer and is the rescue disk for this PC. Keep it.
- Drive layout: the SSD arrived with a 16 MB reserved partition plus one data partition and no room for a boot partition, so both were deleted in Setup and Windows was installed into the unallocated space.
- Account: local account; the Microsoft sign-in page was skipped during setup. A Microsoft account was being added afterwards from Settings.
- Restore point: created on 5 October 2026 after the cleanup, with System Protection on for C:.
- Windows Update: current as of 5 October 2026, including optional driver updates.

## Drivers and software

Most drivers arrived through ASUS DriverHub (which the BIOS installs on first boot) and Windows Update; the graphics driver came from NVIDIA directly.

| Component | Driver or app | Version | Source |
| --- | --- | --- | --- |
| Chipset | AMD Chipset Software | 8.03.25.247 | ASUS package via DriverHub ([AMD's page](https://www.amd.com/en/support/downloads/drivers.html/chipsets/am5/b850.html) has 8.08.12.551 if ever needed) |
| Graphics | NVIDIA GeForce Game Ready | 617.14 (22 Sep 2026) | [NVIDIA drivers](https://www.nvidia.com/en-us/drivers/); the NVIDIA App handles updates from here |
| Audio | Realtek Audio Driver | 6.0.9888.1 | DriverHub |
| Wired network | Realtek RTL8125 2.5 GbE | 11.27.50.919 | DriverHub; the PC is on cable |
| Wi-Fi and Bluetooth | MediaTek MT7922 | ASUS packages 3.6.0.1425 and 1.1147.0.610 | [ASUS driver page](https://www.asus.com/motherboards-components/motherboards/prime/prime-b850m-a-wifi/helpdesk_download/?os=W11) or Windows Update optional updates |
| CPU graphics | AMD Software (Adrenalin) | 2026.04.15 | DriverHub; harmless, left installed |

User software on the machine: Riot Client, Valorant and Vanguard, SteelSeries GG 120, ATK Hub 3.2.27, Claude desktop, ChatGPT, HWiNFO64 for temperatures. The BIOS and driver installers are kept in the laptop's Downloads folder, not on this PC.

One practical note: Vanguard blocks remote mouse input, so remote help on this PC works by keyboard only.

## Settings changed and apps removed

The gaming settings below were applied on 5 October 2026, after the cleanup script ran; the restore point was taken after both.

**Display and NVIDIA**: monitor at 180 Hz over DisplayPort; Variable refresh rate, Optimizations for windowed games and Hardware-accelerated GPU scheduling on; FreeSync on in the monitor menu and G-SYNC on in the NVIDIA App; Low Latency Mode on; V-Sync off in games with a frame cap around 175.

**Windows**: Power mode Best performance (Balanced plan underneath); Game Mode on; Enhance pointer precision off; startup apps trimmed; Start menu recommendations, Widgets and Search highlights off. Memory integrity (Core isolation) was offered as optional and may be on or off.

**Removed by Clean-PC.ps1** (log in Downloads\\Clean-PC-log.txt): Xbox Game Bar, Xbox app, Xbox identity and its two helpers, Teams, new Outlook, Microsoft 365 Copilot, To Do, Clipchamp, Dev Home, News, Weather, Phone Link, Power Automate, Feedback Hub, Quick Assist, Solitaire, Sticky Notes, OneDrive, ASUS DriverHub and Asus MB Manager. Game Bar background capture and the Win+G popup were disabled. LinkedIn, Copilot, Maps, Movies & TV, Family and Tips were never on this install.

**Left behind, by choice**: ASUS GlideX and three ASUS background services (AsusCertService, AsusFanControlService, AXSP) came back after the next boot because the BIOS DriverHub option is still on. The updated script in Downloads removes them once that option is off.

To get anything Xbox back for Game Pass or Store games, install "Xbox" from the Microsoft Store; everything else reinstalls from the Store the same way.

## Problems hit and how they were fixed

Seven things went sideways over the two days; none left damage, and each has a known fix if it comes back.

| Date | Problem | Fix |
| --- | --- | --- |
| 5 Oct | ASUS DriverHub and GlideX reappeared after a restart | BIOS option still on; disable it, then re-run the script |
| 4 Oct | Setup refused the SSD: "error selecting this partition for install" | Deleted the 16 MB reserved and the Data partition, installed into unallocated space |
| 4 Oct | First boot from the stick: 0xc0000098, winload.efi missing or corrupt | Pressed Enter to retry and it booted; the stick had been through a disk repair (FOUND.000 folder, two folders damaged) |
| 4 Oct | Media Creation Tool: "Sorry, something happened" on the first run | Second run completed (slow stick, about 1 MB/s for the big image); ISO plus Rufus on the external SSD was the fallback |
| 4 Oct | BIOS showed one 32 GB stick; the kit is a single stick | Nothing to fix; runs single-channel until a second identical stick is added |
| 4 Oct | "New CPU installed, fTPM/PSP NV corrupted" on first power-on | Pressed Y; normal on a new board |
| 4 Oct | Stock AMD plastic brackets were still on the socket when the pump was first placed | Removed the two brackets, kept the backplate, screwed in the cooler's standoffs, then mounted the pump on an X of MasterGel Pro |

Two habits that would have avoided most of this: eject USB sticks properly before pulling them, and use a brand-name USB 3 stick for installers rather than a generic one.

## Open items and upgrade path

The build is complete and in daily use; what remains is a short list of checks and two decisions.

- [ ] Temperature check: 20 minutes of gaming with HWiNFO64 open. Pass is CPU under 85 °C and GPU under 80 °C at their maximums. Above 90 on the CPU means re-seating the pump.
- [x] Confirm in Task Manager: memory 5200 MT/s, slots used 1 of 4, GPU 0 is the RTX 5070 Ti.
- [ ] BIOS: DriverHub off, Armoury Crate auto-install off, quieter case-fan curve, then re-run Clean-PC.ps1 and answer y.
- [ ] BIOS 1804 when convenient (EZ Flash 3, same steps as before; DOCP needs re-enabling afterwards).

**Upgrades, in order of value**: a second Corsair Dominator Platinum RGB 32 GB DDR5-5200 CL40 stick of the exact same model into slot B2 for 64 GB in dual channel; PBO and Curve Optimizer tuning on the 9800X3D for a few percent more, only with time to test stability.

**Warranty notes**: keep the Amazon.sa order emails as proof of purchase for the CPU, board, cooler, case and PSU. The TUF Gaming 750W Gold Evo carries an 8-year warranty. The PL240 Flux's pump is rated at 160,000 hours; if it ever gurgles continuously or the CPU runs hot at idle, check the pump header first, then the mount.
