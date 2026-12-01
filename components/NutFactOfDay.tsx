'use client'

import { useEffect, useState } from 'react'

const facts = [
  // Cell basics
  'A sperm cell is a reproductive cell, also called a gamete.',
  'A human sperm cell normally carries one set of 23 chromosomes.',
  'A human egg cell normally carries one set of 23 chromosomes.',
  'At fertilization, the egg and sperm usually contribute one chromosome set each.',
  'The sperm head contains its nucleus.',
  'The nucleus carries the sperm cell’s genetic material.',
  'The sperm cell has a head, a midpiece, and a tail.',
  'The acrosome is a cap-like structure on the sperm head.',
  'The acrosome contains molecules used during fertilization.',
  'The sperm tail is also called a flagellum.',
  'The flagellum helps propel the sperm cell.',
  'The midpiece is located between the head and tail.',
  'The midpiece contains many mitochondria.',
  'Mitochondria help supply energy for cell functions.',
  'Sperm cells are microscopic and require magnification to see individually.',
  'Sperm shape is one feature that can be assessed in a laboratory.',
  'Sperm movement is called motility.',
  'A sperm cell’s genetic material is packaged inside its head.',
  'Sperm cells are specialized for delivering genetic material to an egg.',
  'Meiosis is the type of cell division that makes sperm and eggs.',
  'Meiosis reduces the chromosome number in reproductive cells by half.',
  'Meiosis can shuffle genetic material into new combinations.',
  'In humans, an egg typically contributes an X chromosome.',
  'A human sperm typically carries either an X or a Y chromosome.',
  'Chromosomes are structures made of DNA and proteins.',
  'The sperm cell membrane surrounds and protects the cell.',
  'The acrosome reaction is part of the fertilization process.',
  'Sperm motility and sperm count are different measurements.',
  'Sperm morphology describes the size and shape of sperm cells.',
  'A semen sample contains fluid as well as sperm cells.',

  // Production and anatomy
  'Sperm are produced in the testes.',
  'Sperm develop inside tiny coiled structures called seminiferous tubules.',
  'The process of making sperm is called spermatogenesis.',
  'Sertoli cells support developing sperm inside the testes.',
  'Leydig cells in the testes produce testosterone.',
  'Hormones help regulate sperm production.',
  'Follicle-stimulating hormone is involved in regulating sperm production.',
  'Luteinizing hormone signals the testes to produce testosterone.',
  'Sperm production usually begins during puberty.',
  'Sperm development takes place over many weeks.',
  'New sperm are produced continually after puberty, though production varies.',
  'Newly produced sperm continue maturing in the epididymis.',
  'The epididymis is a long, coiled tube behind each testicle.',
  'The vas deferens transports sperm away from the epididymis.',
  'The urethra carries semen out of the body during ejaculation.',
  'Sperm mix with fluids from reproductive glands to form semen.',
  'The seminal vesicles contribute fluid to semen.',
  'Seminal-vesicle fluid contains nutrients, including fructose.',
  'The prostate gland contributes fluid to semen.',
  'The bulbourethral glands produce mucus that lubricates the urethra.',
  'Semen is not made up of sperm alone.',
  'Most of a semen sample’s volume comes from glandular fluids.',
  'The amount of semen can vary from one sample to another.',
  'Sperm concentration means the number of sperm in a measured volume.',
  'The total sperm number and sperm concentration are related but distinct.',
  'The testes are located in the scrotum outside the main body cavity.',
  'The scrotum helps regulate the temperature around the testes.',
  'Sperm development is sensitive to the conditions inside the testes.',
  'The reproductive tract provides the route sperm travel during ejaculation.',
  'Ejaculation moves semen through the urethra and out of the body.',

  // Fertilization and reproduction
  'Fertilization is when a sperm cell joins with an egg cell.',
  'In humans, fertilization usually happens in a fallopian tube.',
  'Ovulation is the release of an egg from an ovary.',
  'An egg can be fertilized only during a limited period after ovulation.',
  'Sperm can sometimes survive in the reproductive tract for several days.',
  'Because sperm may survive for days, intercourse before ovulation can still result in pregnancy.',
  'The fertile window includes the days leading up to ovulation and around ovulation.',
  'The timing of ovulation can vary between people and between cycles.',
  'Cervical mucus changes during the menstrual cycle.',
  'Some cervical-mucus changes around ovulation can help sperm movement.',
  'Sperm must travel from the vagina through the cervix and uterus toward a fallopian tube.',
  'Only a small fraction of ejaculated sperm reach the upper reproductive tract.',
  'Sperm undergo changes in the reproductive tract before they can fertilize an egg.',
  'Those changes are commonly called capacitation.',
  'Capacitation prepares sperm for interactions involved in fertilization.',
  'The zona pellucida is a protective layer around an egg.',
  'The acrosome reaction helps sperm interact with the egg’s outer layers.',
  'Fertilization activates changes that normally prevent additional sperm from entering the egg.',
  'After fertilization, the resulting cell is called a zygote.',
  'The zygote begins dividing as it develops.',
  'Early cell divisions happen as the developing embryo travels toward the uterus.',
  'Implantation is when an early embryo attaches to the uterine lining.',
  'Sperm movement is only one part of the complex process of conception.',
  'Pregnancy depends on factors involving both reproductive partners.',
  'The egg and sperm each contribute genetic material to the embryo.',
  'Sperm carry different combinations of genetic variants.',
  'Genetic recombination occurs during the production of reproductive cells.',
  'A sperm cell’s tail movement is not the same thing as fertilization.',
  'The number of sperm in semen does not by itself determine whether conception occurs.',
  'Reproductive biology involves coordinated changes in sperm, egg, and reproductive tract.',

  // Testing and health
  'A semen analysis is a laboratory test that examines a semen sample.',
  'A semen analysis can measure sperm concentration.',
  'A semen analysis can assess how sperm move.',
  'A semen analysis can assess sperm shape.',
  'A semen analysis can measure the volume of a semen sample.',
  'Some semen analyses also assess sperm vitality.',
  'Sperm vitality describes what proportion of sperm are alive.',
  'Laboratories may assess how a semen sample changes consistency after collection.',
  'Semen-analysis results are interpreted using laboratory reference ranges.',
  'A single semen-analysis result does not always tell the whole story.',
  'Semen-analysis results can vary between samples.',
  'A clinician may recommend repeat testing depending on the situation.',
  'Follow the laboratory’s instructions when providing a semen sample.',
  'The laboratory may give instructions about how to collect and deliver a sample.',
  'Sperm count, movement, and shape are separate measurements.',
  'A semen analysis is one part of evaluating male reproductive health.',
  'A test result should be interpreted alongside a person’s health history.',
  'Some medical conditions can affect sperm production or transport.',
  'Some infections can affect the reproductive system.',
  'Varicocele is an enlargement of veins in the scrotum.',
  'Hormone signals are important for normal sperm production.',
  'Some hormone treatments can affect the body’s own sperm production.',
  'Some medications may affect reproductive function.',
  'Smoking is associated with poorer reproductive health in some studies.',
  'Health habits can affect general health, but cannot guarantee fertility.',
  'Sperm can be frozen and stored for future use; this is called cryopreservation.',
  'Sperm cryopreservation may be discussed before some medical treatments.',
  'In vitro fertilization brings eggs and sperm together in a laboratory setting.',
  'ICSI is a fertility procedure in which one sperm is injected into an egg.',
  'For personal fertility questions, a qualified healthcare professional can interpret testing and discuss options.',
]

function localDateIndex(date: Date) {
  const utcDay = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  )
  return ((utcDay % facts.length) + facts.length) % facts.length
}

export default function NutFactOfDay() {
  const [factIndex, setFactIndex] = useState<number | null>(null)

  useEffect(() => {
    function updateFact() {
      setFactIndex(localDateIndex(new Date()))
    }

    updateFact()

    // Refresh the displayed fact after midnight if the page stays open.
    const timer = window.setInterval(updateFact, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <aside
      style={{
        maxWidth: 440,
        marginTop: 18,
        padding: 14,
        border: '1px solid #ccc',
        borderRadius: 12,
        background: '#f7f7f7',
        color: '#111',
      }}
    >
      <strong style={{ fontSize: 13, letterSpacing: 1 }}>
        NUT FACT OF THE DAY
      </strong>

      {factIndex === null ? (
        <p style={{ margin: '8px 0' }}>Loading today’s fact…</p>
      ) : (
        <>
          <p style={{ margin: '8px 0', lineHeight: 1.5 }}>
            {facts[factIndex]}
          </p>

          <small style={{ color: '#666' }}>
            Educational information—not medical advice.{' '}
            <a
              href="https://my.clevelandclinic.org/health/body/sperm"
              target="_blank"
              rel="noreferrer"
              style={{ color: '#333' }}
            >
              Sperm overview
            </a>
            {' · '}
            <a
              href="https://medlineplus.gov/lab-tests/semen-analysis/"
              target="_blank"
              rel="noreferrer"
              style={{ color: '#333' }}
            >
              Semen analysis
            </a>
          </small>
        </>
      )}
    </aside>
  )
}