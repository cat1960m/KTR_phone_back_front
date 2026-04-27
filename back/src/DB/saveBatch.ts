import { Response } from "express"
import { BatchBody } from "../../../shared/commonTypes"
import { db } from "."
import { batches, materials, serialNumberNs } from "./schema"
import { and, eq } from "drizzle-orm"
import { getIdentResultN } from "./helpers/getIdentResultN"
import { getSerialNumberNByIdentNumber } from "./helpers/getSerialNumberNByIdentNumber"

type Props = {
    batch: BatchBody,
    res: Response
}

export const saveBatch = async({batch, res}: Props) => {
  const error = "Can not add batch to DB";
  
      
   
   try {
    const sn= await getSerialNumberNByIdentNumber(batch.serialNumber);

    console.log("--save batches sn=", sn)

    const data = await db.select({id: batches.id}).from(batches)
        .leftJoin(serialNumberNs, eq(batches.serialNumberId, serialNumberNs.id))
        .leftJoin(materials, eq(materials.id, batches.materialId))
        .where(and(eq(materials.number, batch.materialNumber) , eq(serialNumberNs.sn, batch.serialNumber)))

    console.log("--save batches data=", data)

    if(data.length) {
        await db.update(batches).set({name: batch.name , count: batch.count}).where(eq(batches.id, data[0].id))
    }  else {
        const material = await db.select().from(materials).where(eq(materials.number, batch.materialNumber))
        
        console.log("--save batches material=", material)
        if(!sn || !material.length) {
            return res.status(500).send(error);
        }
        await db.insert(batches).values({
            serialNumberId: sn.id,
            materialId: material[0].id,
            name: batch.name,
            count: batch.count
        })

        console.log("--save batchesinserted !!")

    }
     const snNew= await getSerialNumberNByIdentNumber(batch.serialNumber);

     console.log("--save batches snNew=", snNew)

     if(!snNew) {
            return res.status(500).send(error);
     }

    const identResult = await getIdentResultN({serialNumber: snNew})

     console.log("--save batches identResult=", identResult)

    if(!identResult) {
          return res.status(500).send(error);
    }

    res.status(200).json(identResult)

} catch {
     return res.status(500).send(error);
}


}